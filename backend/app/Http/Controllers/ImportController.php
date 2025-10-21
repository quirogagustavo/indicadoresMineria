<?php

namespace App\Http\Controllers;

use App\Models\ProveedorLocal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class ImportController extends Controller
{
    /**
     * Importar proveedores desde CSV
     */
    public function importarProveedores(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'file' => 'required|file|mimes:csv,txt|max:2048',
        ], [
            'file.required' => 'Debe seleccionar un archivo CSV',
            'file.mimes' => 'El archivo debe ser CSV',
            'file.max' => 'El archivo no debe superar los 2MB',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Error de validación',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $file = $request->file('file');
            $handle = fopen($file->getPathname(), 'r');
            
            // Leer la primera línea (encabezados)
            $headers = fgetcsv($handle, 1000, ',');
            
            if (!$headers) {
                return response()->json([
                    'message' => 'El archivo CSV está vacío o tiene formato incorrecto'
                ], 422);
            }

            $importados = 0;
            $errores = [];
            $linea = 1;

            while (($data = fgetcsv($handle, 1000, ',')) !== false) {
                $linea++;
                
                // Crear array asociativo con los datos
                $row = array_combine($headers, $data);
                
                // Normalizar facturación anual: convertir formato argentino a decimal
                if (isset($row['facturacion_anual']) && !empty($row['facturacion_anual'])) {
                    // Remover puntos (separador de miles) y reemplazar coma por punto (decimal)
                    $row['facturacion_anual'] = str_replace('.', '', $row['facturacion_anual']);
                    $row['facturacion_anual'] = str_replace(',', '.', $row['facturacion_anual']);
                }
                
                // Validar cada fila
                $validatorRow = Validator::make($row, [
                    'razon_social' => 'required|string|max:255',
                    'cuit' => 'required|string|size:11|unique:proveedores_locales,cuit',
                    'localidad' => [
                        'required',
                        'string',
                        Rule::in(ProveedorLocal::getOpcionesLocalidad())
                    ],
                    'rubro' => [
                        'required',
                        'string',
                        Rule::in(ProveedorLocal::getOpcionesRubro())
                    ],
                    'categoria' => [
                        'required',
                        'string',
                        Rule::in(ProveedorLocal::getTodasCategorias())
                    ],
                    'proveedor_principal' => 'required|in:si,no',
                    'categoria_arca' => [
                        'required',
                        Rule::in(ProveedorLocal::getCategoriasArca())
                    ],
                    'facturacion_anual' => 'required|numeric|min:0',
                ]);

                if ($validatorRow->fails()) {
                    $errores[] = [
                        'linea' => $linea,
                        'errores' => $validatorRow->errors()->all()
                    ];
                    continue;
                }

                // Validar CUIT
                $cuit = preg_replace('/[^0-9]/', '', $row['cuit']);
                if (!ProveedorLocal::validarCuit($cuit)) {
                    $errores[] = [
                        'linea' => $linea,
                        'errores' => ['El CUIT es inválido']
                    ];
                    continue;
                }

                // Crear el proveedor
                ProveedorLocal::create([
                    'user_id' => $request->user()->id,
                    'razon_social' => $row['razon_social'],
                    'cuit' => $cuit,
                    'localidad' => $row['localidad'],
                    'rubro' => $row['rubro'],
                    'categoria' => $row['categoria'],
                    'proveedor_principal' => $row['proveedor_principal'],
                    'categoria_arca' => $row['categoria_arca'],
                    'facturacion_anual' => $row['facturacion_anual'],
                ]);

                $importados++;
            }

            fclose($handle);

            return response()->json([
                'message' => "Importación completada. {$importados} proveedores importados.",
                'importados' => $importados,
                'errores' => $errores,
                'total_errores' => count($errores)
            ], 200);

        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Error al procesar el archivo',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Obtener formato del CSV
     */
    public function formatoCsv()
    {
        $formato = [
            'encabezados' => [
                'razon_social',
                'cuit',
                'localidad',
                'rubro',
                'categoria',
                'proveedor_principal',
                'categoria_arca',
                'facturacion_anual'
            ],
            'ejemplo' => [
                'razon_social' => 'Proveedor Ejemplo SA',
                'cuit' => '20123456789',
                'localidad' => 'Proveedores Locales de la Comunidad',
                'rubro' => 'Servicios',
                'categoria' => 'Servicios de Salud',
                'proveedor_principal' => 'si',
                'categoria_arca' => 'A',
                'facturacion_anual' => '1.500.000,50'
            ],
            'localidades_validas' => ProveedorLocal::getOpcionesLocalidad(),
            'rubros_validos' => ProveedorLocal::getOpcionesRubro(),
            'categorias_bienes' => ProveedorLocal::getCategoriasBienes(),
            'categorias_servicios' => ProveedorLocal::getCategoriasServicios(),
            'categorias_arca' => ProveedorLocal::getCategoriasArca(),
            'notas' => [
                'El CUIT debe tener 11 dígitos sin guiones',
                'proveedor_principal debe ser "si" o "no"',
                'categoria_arca debe ser A, B, C, D, E o F',
                'facturacion_anual es OBLIGATORIO y debe usar formato argentino: punto (.) como separador de miles y coma (,) como separador decimal',
                'Ejemplos válidos de facturación: 1.500.000,00 o 2.350.750,50 o 850.000,00',
                'La categoría debe corresponder al rubro seleccionado'
            ]
        ];

        return response()->json($formato, 200);
    }
}

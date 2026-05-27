using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Data.SqlClient;
using Dapper;
using CleanCore360.API.Models;
using System.Security.Claims;

namespace CleanCore360.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ProductosController : ControllerBase
    {
        private readonly string _connectionString;

        public ProductosController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductoViewModel>>> Get()
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = @"SELECT p.*, g.Nombre as Grupo, f.Nombre as Familia 
                        FROM Productos p
                        LEFT JOIN Grupos g ON p.IdGrupo = g.Id
                        LEFT JOIN Familias f ON p.IdFamilia = f.Id";
            var productos = await connection.QueryAsync<ProductoViewModel>(sql);
            return Ok(productos);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Producto>> GetById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = "SELECT * FROM Productos WHERE Id = @Id";
            var producto = await connection.QueryFirstOrDefaultAsync<Producto>(sql, new { Id = id });

            if (producto == null)
                return NotFound();

            return Ok(producto);
        }

        [HttpPost]
        public async Task<ActionResult<Producto>> Post(Producto producto)
        {
            using var connection = new SqlConnection(_connectionString);
            
            // Validar SKU único
            var count = await connection.ExecuteScalarAsync<int>("SELECT COUNT(1) FROM Productos WHERE SKU = @SKU", new { producto.SKU });
            if (count > 0) return BadRequest("El SKU ya existe. Debe ser único.");

            var sql = @"INSERT INTO Productos (SKU, CodigoBarras, Nombre, Descripcion, Presentaciones, Unidad, PrecioVenta, PrecioMayoreo, PrecioDistribuidor, Imagen, IdGrupo, IdFamilia, Activo, FechaAlta) 
                        VALUES (@SKU, @CodigoBarras, @Nombre, @Descripcion, @Presentaciones, @Unidad, @PrecioVenta, @PrecioMayoreo, @PrecioDistribuidor, @Imagen, @IdGrupo, @IdFamilia, @Activo, @FechaAlta);
                        SELECT CAST(SCOPE_IDENTITY() as int);";
            
            var id = await connection.QuerySingleAsync<int>(sql, producto);
            producto.Id = id;
            
            return CreatedAtAction(nameof(GetById), new { id = producto.Id }, producto);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, Producto producto)
        {
            if (id != producto.Id) return BadRequest();

            using var connection = new SqlConnection(_connectionString);
            
            // Validar SKU único (excluyendo el actual)
            var count = await connection.ExecuteScalarAsync<int>("SELECT COUNT(1) FROM Productos WHERE SKU = @SKU AND Id <> @Id", new { producto.SKU, Id = id });
            if (count > 0) return BadRequest("El SKU ya existe para otro artículo.");

            var sql = @"UPDATE Productos SET 
                        SKU = @SKU, CodigoBarras = @CodigoBarras, Nombre = @Nombre, 
                        Descripcion = @Descripcion, Presentaciones = @Presentaciones, 
                        Unidad = @Unidad, PrecioVenta = @PrecioVenta, PrecioMayoreo = @PrecioMayoreo, PrecioDistribuidor = @PrecioDistribuidor, Imagen = @Imagen, 
                        IdGrupo = @IdGrupo, IdFamilia = @IdFamilia, Activo = @Activo 
                        WHERE Id = @Id";
            
            await connection.ExecuteAsync(sql, producto);
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            
            // Validar si tiene cotizaciones
            var hasQuotes = await connection.ExecuteScalarAsync<int>("SELECT COUNT(1) FROM CotizacionDetalle WHERE ProductoId = @Id", new { Id = id });
            if (hasQuotes > 0) return BadRequest("No se puede eliminar el producto porque tiene cotizaciones asociadas. Intente desactivarlo.");

            await connection.ExecuteAsync("DELETE FROM Productos WHERE Id = @Id", new { Id = id });
            return NoContent();
        }
        [HttpGet("{id}/costos")]
        public async Task<ActionResult<IEnumerable<ProductoCosto>>> GetCostos(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = @"SELECT c.*, p.Nombre as ProveedorNombre, u.Nombre as UsuarioNombre 
                        FROM ProductoCostos c
                        JOIN Proveedores p ON c.ProveedorId = p.Id
                        LEFT JOIN Usuarios u ON c.UsuarioId = u.Id
                        WHERE c.ProductoId = @Id AND c.Activo = 1
                        ORDER BY c.Fecha DESC";
            return Ok(await connection.QueryAsync<ProductoCosto>(sql, new { Id = id }));
        }

        [HttpPost("costos")]
        public async Task<IActionResult> PostCosto(ProductoCosto costo)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            costo.UsuarioId = userId;

            using var connection = new SqlConnection(_connectionString);
            await connection.OpenAsync();
            using var transaction = await connection.BeginTransactionAsync();

            try
            {
                var sql = @"INSERT INTO ProductoCostos (ProductoId, ProveedorId, Costo, Fecha, Notas, Activo, UsuarioId) 
                            VALUES (@ProductoId, @ProveedorId, @Costo, GETDATE(), @Notas, 1, @UsuarioId)";
                await connection.ExecuteAsync(sql, costo, transaction: transaction);

                // Calcular precios automáticamente basándose en márgenes configurados:
                var margenes = await GetMargenesAsync(connection, transaction);
                decimal precioTienda = costo.Costo * (1 + margenes.Tienda / 100m);
                decimal precioMayoreo = costo.Costo * (1 + margenes.Mayoreo / 100m);
                decimal precioDistribuidor = costo.Costo * (1 + margenes.Distribuidor / 100m);

                var updatePricesSql = @"UPDATE Productos SET 
                                            PrecioVenta = @PrecioTienda,
                                            PrecioMayoreo = @PrecioMayoreo,
                                            PrecioDistribuidor = @PrecioDistribuidor
                                        WHERE Id = @ProductoId";

                await connection.ExecuteAsync(updatePricesSql, new {
                    PrecioTienda = precioTienda,
                    PrecioMayoreo = precioMayoreo,
                    PrecioDistribuidor = precioDistribuidor,
                    ProductoId = costo.ProductoId
                }, transaction: transaction);

                await transaction.CommitAsync();
                return Ok();
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, $"Error al registrar costo y automatizar precios: {ex.Message}");
            }
        }

        [HttpDelete("costos/{id}")]
        public async Task<IActionResult> DeleteCosto(int id)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            using var connection = new SqlConnection(_connectionString);
            // Soft delete: marcar como inactivo y registrar quién lo borró
            await connection.ExecuteAsync("UPDATE ProductoCostos SET Activo = 0, UsuarioId = @UserId WHERE Id = @Id", new { Id = id, UserId = userId });
            return NoContent();
        }

        [HttpPut("costos/{id}")]
        public async Task<IActionResult> PutCosto(int id, ProductoCosto costo)
        {
            if (id != costo.Id) return BadRequest();
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            costo.UsuarioId = userId;

            using var connection = new SqlConnection(_connectionString);
            await connection.OpenAsync();
            using var transaction = await connection.BeginTransactionAsync();

            try
            {
                var sql = "UPDATE ProductoCostos SET ProveedorId = @ProveedorId, Costo = @Costo, Notas = @Notas, UsuarioId = @UsuarioId WHERE Id = @Id";
                await connection.ExecuteAsync(sql, costo, transaction: transaction);

                // Recalcular precios automáticamente basándose en márgenes configurados:
                var margenes = await GetMargenesAsync(connection, transaction);
                decimal precioTienda = costo.Costo * (1 + margenes.Tienda / 100m);
                decimal precioMayoreo = costo.Costo * (1 + margenes.Mayoreo / 100m);
                decimal precioDistribuidor = costo.Costo * (1 + margenes.Distribuidor / 100m);

                var updatePricesSql = @"UPDATE Productos SET 
                                            PrecioVenta = @PrecioTienda,
                                            PrecioMayoreo = @PrecioMayoreo,
                                            PrecioDistribuidor = @PrecioDistribuidor
                                        WHERE Id = @ProductoId";

                await connection.ExecuteAsync(updatePricesSql, new {
                    PrecioTienda = precioTienda,
                    PrecioMayoreo = precioMayoreo,
                    PrecioDistribuidor = precioDistribuidor,
                    ProductoId = costo.ProductoId
                }, transaction: transaction);

                await transaction.CommitAsync();
                return NoContent();
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, $"Error al editar costo y automatizar precios: {ex.Message}");
            }
        }

        [HttpPost("upload-imagen")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadImagen(IFormFile archivo)
        {
            if (archivo == null || archivo.Length == 0)
                return BadRequest("No se recibió ningún archivo.");

            var extensionesPermitidas = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
            var ext = Path.GetExtension(archivo.FileName).ToLowerInvariant();
            if (!extensionesPermitidas.Contains(ext))
                return BadRequest("Formato de imagen no permitido. Use JPG, PNG, GIF o WEBP.");

            if (archivo.Length > 5 * 1024 * 1024)
                return BadRequest("El archivo excede el tamaño máximo de 5 MB.");

            var carpeta = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "imagenes");
            Directory.CreateDirectory(carpeta);

            var nombreArchivo = $"{Guid.NewGuid()}{ext}";
            var rutaCompleta = Path.Combine(carpeta, nombreArchivo);

            using (var stream = new FileStream(rutaCompleta, FileMode.Create))
            {
                await archivo.CopyToAsync(stream);
            }

            return Ok(new { url = $"/imagenes/{nombreArchivo}" });
        }

        [HttpPost("bulk")]
        public async Task<IActionResult> BulkPost([FromBody] List<Producto> productos, [FromQuery] string estrategiaDuplicados = "skip")
        {
            if (productos == null || productos.Count == 0)
                return BadRequest("No se recibieron productos para importar.");

            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            using var connection = new SqlConnection(_connectionString);
            await connection.OpenAsync();
            using var transaction = await connection.BeginTransactionAsync();

            try
            {
                // Cargar SKUs existentes para validación en memoria y mayor velocidad
                var existingProducts = (await connection.QueryAsync<(int Id, string SKU)>("SELECT Id, SKU FROM Productos", transaction: transaction))
                    .ToDictionary(x => x.SKU, x => x.Id, StringComparer.OrdinalIgnoreCase);

                var margenes = await GetMargenesAsync(connection, transaction);
                int insertados = 0;
                int actualizados = 0;
                int omitidos = 0;

                foreach (var prod in productos)
                {
                    // Validaciones básicas de integridad
                    if (string.IsNullOrWhiteSpace(prod.SKU)) continue;
                    if (string.IsNullOrWhiteSpace(prod.Nombre)) continue;
                    if (string.IsNullOrWhiteSpace(prod.Unidad)) continue;

                    prod.SKU = prod.SKU.Trim();
                    prod.Nombre = prod.Nombre.Trim();

                    // Automatización de precios si se proporciona Costo basándose en configuraciones
                    if (prod.Costo.HasValue && prod.Costo.Value > 0)
                    {
                        if (prod.PrecioVenta == 0)
                            prod.PrecioVenta = prod.Costo.Value * (1 + margenes.Tienda / 100m);

                        if (!prod.PrecioMayoreo.HasValue || prod.PrecioMayoreo == 0)
                            prod.PrecioMayoreo = prod.Costo.Value * (1 + margenes.Mayoreo / 100m);

                        if (!prod.PrecioDistribuidor.HasValue || prod.PrecioDistribuidor == 0)
                            prod.PrecioDistribuidor = prod.Costo.Value * (1 + margenes.Distribuidor / 100m);
                    }

                    if (existingProducts.TryGetValue(prod.SKU, out int existingId))
                    {
                        if (estrategiaDuplicados.Equals("update", StringComparison.OrdinalIgnoreCase))
                        {
                            var updateSql = @"UPDATE Productos SET 
                                                CodigoBarras = @CodigoBarras, Nombre = @Nombre, 
                                                Descripcion = @Descripcion, Presentaciones = @Presentaciones, 
                                                Unidad = @Unidad, PrecioVenta = @PrecioVenta, 
                                                PrecioMayoreo = @PrecioMayoreo, PrecioDistribuidor = @PrecioDistribuidor,
                                                IdGrupo = @IdGrupo, IdFamilia = @IdFamilia, Activo = @Activo 
                                              WHERE Id = @Id";

                            await connection.ExecuteAsync(updateSql, new {
                                prod.CodigoBarras,
                                prod.Nombre,
                                prod.Descripcion,
                                prod.Presentaciones,
                                prod.Unidad,
                                prod.PrecioVenta,
                                prod.PrecioMayoreo,
                                prod.PrecioDistribuidor,
                                prod.IdGrupo,
                                prod.IdFamilia,
                                prod.Activo,
                                Id = existingId
                            }, transaction: transaction);

                            // Registrar costo del producto existente si se proporciona
                            if (prod.Costo.HasValue && prod.Costo.Value > 0 && prod.ProveedorId.HasValue && prod.ProveedorId.Value > 0)
                            {
                                var insertCostoSql = @"INSERT INTO ProductoCostos (ProductoId, ProveedorId, Costo, Fecha, Notas, Activo, UsuarioId) 
                                                        VALUES (@ProductoId, @ProveedorId, @Costo, GETDATE(), 'Carga Masiva (Actualización)', 1, @UsuarioId)";
                                await connection.ExecuteAsync(insertCostoSql, new {
                                    ProductoId = existingId,
                                    prod.ProveedorId,
                                    prod.Costo,
                                    UsuarioId = userId
                                }, transaction: transaction);
                            }

                            actualizados++;
                        }
                        else
                        {
                            omitidos++;
                        }
                    }
                    else
                    {
                        var insertSql = @"INSERT INTO Productos (SKU, CodigoBarras, Nombre, Descripcion, Presentaciones, Unidad, PrecioVenta, PrecioMayoreo, PrecioDistribuidor, Imagen, IdGrupo, IdFamilia, Activo, FechaAlta) 
                                          VALUES (@SKU, @CodigoBarras, @Nombre, @Descripcion, @Presentaciones, @Unidad, @PrecioVenta, @PrecioMayoreo, @PrecioDistribuidor, @Imagen, @IdGrupo, @IdFamilia, @Activo, GETDATE());
                                          SELECT CAST(SCOPE_IDENTITY() as int);";

                        var newId = await connection.QuerySingleAsync<int>(insertSql, prod, transaction: transaction);

                        // Registrar costo del nuevo producto si se proporciona
                        if (prod.Costo.HasValue && prod.Costo.Value > 0 && prod.ProveedorId.HasValue && prod.ProveedorId.Value > 0)
                        {
                            var insertCostoSql = @"INSERT INTO ProductoCostos (ProductoId, ProveedorId, Costo, Fecha, Notas, Activo, UsuarioId) 
                                                    VALUES (@ProductoId, @ProveedorId, @Costo, GETDATE(), 'Carga Masiva (Creación)', 1, @UsuarioId)";
                            await connection.ExecuteAsync(insertCostoSql, new {
                                ProductoId = newId,
                                prod.ProveedorId,
                                prod.Costo,
                                UsuarioId = userId
                            }, transaction: transaction);
                        }

                        insertados++;
                    }
                }

                await transaction.CommitAsync();

                return Ok(new { 
                    success = true, 
                    insertados, 
                    actualizados, 
                    omitidos,
                    totalProcesados = productos.Count
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, $"Error en la transacción de carga masiva: {ex.Message}");
            }
        }

        private async Task<(decimal Tienda, decimal Mayoreo, decimal Distribuidor)> GetMargenesAsync(SqlConnection connection, System.Data.Common.DbTransaction? transaction = null)
        {
            try
            {
                var sql = "SELECT Clave, Valor FROM Configuraciones WHERE Clave IN ('MargenTienda', 'MargenMayoreo', 'MargenDistribuidor')";
                var configs = (await connection.QueryAsync<(string Clave, string Valor)>(sql, transaction: transaction))
                               .ToDictionary(x => x.Clave, x => x.Valor, StringComparer.OrdinalIgnoreCase);

                decimal mTienda = configs.TryGetValue("MargenTienda", out var vt) && decimal.TryParse(vt, out var t) ? t : 100m;
                decimal mMayoreo = configs.TryGetValue("MargenMayoreo", out var vm) && decimal.TryParse(vm, out var m) ? m : 50m;
                decimal mDistribuidor = configs.TryGetValue("MargenDistribuidor", out var vd) && decimal.TryParse(vd, out var d) ? d : 30m;

                return (mTienda, mMayoreo, mDistribuidor);
            }
            catch
            {
                return (100m, 50m, 30m);
            }
        }
    }
}

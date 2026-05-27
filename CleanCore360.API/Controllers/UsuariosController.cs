using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Data.SqlClient;
using Dapper;
using CleanCore360.API.Models;
using CleanCore360.API.Models.DTOs;

namespace CleanCore360.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class UsuariosController : ControllerBase
    {
        private readonly string _connectionString;

        public UsuariosController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")!;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Usuario>>> Get()
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = @"SELECT u.Id, u.Nombre, u.Email, u.Activo, u.FechaAlta, u.IdPerfil, p.Nombre as Perfil 
                        FROM Usuarios u
                        LEFT JOIN Perfiles p ON u.IdPerfil = p.Id";
            var users = await connection.QueryAsync<Usuario>(sql);
            return Ok(users);
        }

        [HttpGet("perfiles")]
        public async Task<ActionResult<IEnumerable<Perfil>>> GetPerfiles()
        {
            using var connection = new SqlConnection(_connectionString);
            return Ok(await connection.QueryAsync<Perfil>("SELECT * FROM Perfiles"));
        }

        [HttpPost("perfiles")]
        public async Task<IActionResult> PostPerfil(Perfil perfil)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = "INSERT INTO Perfiles (Nombre, Descripcion) VALUES (@Nombre, @Descripcion)";
            await connection.ExecuteAsync(sql, perfil);
            return Ok();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<Usuario>> GetById(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            var sql = @"SELECT u.Id, u.Nombre, u.Email, u.Activo, u.FechaAlta, u.IdPerfil, p.Nombre as Perfil 
                        FROM Usuarios u
                        LEFT JOIN Perfiles p ON u.IdPerfil = p.Id
                        WHERE u.Id = @Id";
            var usuario = await connection.QueryFirstOrDefaultAsync<Usuario>(sql, new { Id = id });

            if (usuario == null)
                return NotFound();

            return Ok(usuario);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(int id, Usuario usuario)
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar email único (excluyendo el actual)
            var count = await connection.ExecuteScalarAsync<int>(
                "SELECT COUNT(1) FROM Usuarios WHERE Email = @Email AND Id <> @Id",
                new { usuario.Email, Id = id });

            if (count > 0)
                return BadRequest("El correo ya está en uso por otro usuario.");

            var sql = @"UPDATE Usuarios 
                        SET Nombre = @Nombre, Email = @Email, IdPerfil = @IdPerfil, Activo = @Activo
                        WHERE Id = @Id";
            await connection.ExecuteAsync(sql, new
            {
                usuario.Nombre,
                usuario.Email,
                usuario.IdPerfil,
                usuario.Activo,
                Id = id
            });
            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            using var connection = new SqlConnection(_connectionString);
            // Soft-delete: desactivar en lugar de borrar
            await connection.ExecuteAsync(
                "UPDATE Usuarios SET Activo = 0 WHERE Id = @Id", new { Id = id });
            return NoContent();
        }

        [HttpPost("{id}/reset-password")]
        public async Task<IActionResult> ResetPassword(int id, [FromBody] ResetPasswordRequest req)
        {
            if (string.IsNullOrWhiteSpace(req.NuevaPassword) || req.NuevaPassword.Length < 6)
                return BadRequest("La contraseña debe tener al menos 6 caracteres.");

            var hash = BCrypt.Net.BCrypt.HashPassword(req.NuevaPassword);
            using var connection = new SqlConnection(_connectionString);
            await connection.ExecuteAsync(
                "UPDATE Usuarios SET PasswordHash = @Hash WHERE Id = @Id",
                new { Hash = hash, Id = id });
            return Ok(new { message = "Contraseña actualizada correctamente." });
        }
    }
}

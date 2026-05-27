using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.IdentityModel.Tokens;
using Dapper;
using CleanCore360.API.Models;
using CleanCore360.API.Models.DTOs;
using BCrypt.Net;

namespace CleanCore360.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IConfiguration _config;
        private readonly string _connectionString;

        public AuthController(IConfiguration config)
        {
            _config = config;
            _connectionString = config.GetConnectionString("DefaultConnection")!;
        }

        [HttpPost("register")]
        [Microsoft.AspNetCore.Authorization.Authorize]
        public async Task<IActionResult> Register(RegisterRequest request)
        {
            using var connection = new SqlConnection(_connectionString);

            // Verificar si el usuario ya existe
            var existingUser = await connection.QueryFirstOrDefaultAsync<Usuario>(
                "SELECT * FROM Usuarios WHERE Email = @Email", new { request.Email });

            if (existingUser != null)
                return BadRequest("El correo ya está registrado.");

            // Hashear password
            var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

            // Insertar usuario con perfil
            var sql = @"INSERT INTO Usuarios (Nombre, Email, PasswordHash, IdPerfil, Activo, FechaAlta) 
                        VALUES (@Nombre, @Email, @PasswordHash, @IdPerfil, 1, GETDATE());";

            await connection.ExecuteAsync(sql, new 
            { 
                request.Nombre, 
                request.Email, 
                PasswordHash = passwordHash,
                IdPerfil = request.IdPerfil
            });

            return Ok(new { message = "Usuario registrado con éxito." });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginRequest request)
        {
            using var connection = new SqlConnection(_connectionString);

            var user = await connection.QueryFirstOrDefaultAsync<Usuario>(
                "SELECT * FROM Usuarios WHERE Email = @Email AND Activo = 1", new { request.Email });

            if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
                return Unauthorized("Credenciales inválidas.");

            var token = GenerateJwtToken(user);

            return Ok(new AuthResponse
            {
                Token = token,
                Nombre = user.Nombre,
                Email = user.Email
            });
        }

        private string GenerateJwtToken(Usuario user)
        {
            var jwtKey = _config["Jwt:Key"]!;
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Nombre),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim("id", user.Id.ToString())
            };

            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddMinutes(Convert.ToDouble(_config["Jwt:ExpiresInMinutes"])),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}

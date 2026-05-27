using Microsoft.Data.SqlClient;

var builder = WebApplication.CreateBuilder(args);

// ─── Servicios ─────────────────────────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// CORS — permite web y app android en desarrollo
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// Inyectar cadena de conexión como factory
var connStr = builder.Configuration.GetConnectionString("DefaultConnection")!;
builder.Services.AddScoped<SqlConnection>(_ => new SqlConnection(connStr));
builder.Services.AddSingleton(connStr);

// JWT Configuration
var jwtKey = builder.Configuration["Jwt:Key"]!;
var jwtIssuer = builder.Configuration["Jwt:Issuer"]!;
var jwtAudience = builder.Configuration["Jwt:Audience"]!;

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = "Bearer";
    options.DefaultChallengeScheme = "Bearer";
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new Microsoft.IdentityModel.Tokens.TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtIssuer,
        ValidAudience = jwtAudience,
        IssuerSigningKey = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.UTF8.GetBytes(jwtKey))
    };
});

builder.Services.AddAuthorization();

var app = builder.Build();

// ─── Middleware ─────────────────────────────────────────────────────────────
app.UseCors("AllowAll");
app.UseDefaultFiles();
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// Health check rápido — verifica conexión a BD
app.MapGet("/api/health", async (SqlConnection con) =>
{
    try
    {
        await con.OpenAsync();
        return Results.Ok(new
        {
            status  = "OK",
            database = "CleanCore360FBI",
            server  = "192.168.42.9",
            time    = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss")
        });
    }
    catch (Exception ex)
    {
        return Results.Problem($"DB Error: {ex.Message}");
    }
});

app.Run();

using System;

namespace CleanCore360.API.Models
{
    public class Familia
    {
        public int Id { get; set; }
        public int IdGrupo { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public bool Activo { get; set; } = true;
    }
}

using System;

namespace CleanCore360.API.Models
{
    public class FamiliaViewModel
    {
        public int Id { get; set; }
        public int IdGrupo { get; set; }
        public string? Grupo { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public bool Activo { get; set; }
    }
}

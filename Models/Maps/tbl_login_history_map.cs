using System.Data.Entity.ModelConfiguration;
using MySystem.Models.Tables;

namespace MySystem.Models.Maps
{
    public class tbl_login_history_map : EntityTypeConfiguration<tbl_login_history_model>
    {
        public tbl_login_history_map()
        {
            this.ToTable("tbl_login_history");
            this.HasKey(t => t.login_id);
            this.Property(t => t.username);
            this.Property(t => t.role_name);
            this.Property(t => t.login_time);
            this.Property(t => t.created_at);
        }
    }
}
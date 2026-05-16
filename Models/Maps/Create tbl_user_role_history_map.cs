using System.Data.Entity.ModelConfiguration;
using MySystem.Models.Tables;

namespace MySystem.Models.Maps
{
    public class tbl_user_role_history_map : EntityTypeConfiguration<tbl_user_role_history_model>
    {
        public tbl_user_role_history_map()
        {
            this.HasKey(t => t.history_id);

            this.ToTable("tbl_user_role_history");
            this.Property(t => t.history_id).HasColumnName("history_id");
            this.Property(t => t.user_id).HasColumnName("user_id");
            this.Property(t => t.role_id).HasColumnName("role_id");
            this.Property(t => t.assigned_by).HasColumnName("assigned_by");
            this.Property(t => t.assigned_at).HasColumnName("assigned_at");
            this.Property(t => t.created_at).HasColumnName("created_at");
            this.Property(t => t.updated_at).HasColumnName("updated_at");

            this.HasRequired(t => t.User)
                .WithMany(u => u.RoleHistory)
                .HasForeignKey(t => t.user_id);

            this.HasRequired(t => t.Role)
                .WithMany()
                .HasForeignKey(t => t.role_id);
        }
    }
}
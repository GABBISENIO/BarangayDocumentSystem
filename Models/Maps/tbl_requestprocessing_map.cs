using System.Data.Entity.ModelConfiguration;
using MySystem.Models.Tables;

namespace MySystem.Models.Maps
{
    public class tbl_requestprocessing_map : EntityTypeConfiguration<tbl_requestprocessing_model>
    {
        public tbl_requestprocessing_map()
        {
            this.HasKey(t => t.processing_id);

            this.ToTable("tbl_requestprocessing");
            this.Property(t => t.processing_id).HasColumnName("processing_id");
            // NO request_id mapping here
            this.Property(t => t.user_id).HasColumnName("user_id");
            this.Property(t => t.admin_id).HasColumnName("admin_id");
            this.Property(t => t.status_id).HasColumnName("status_id");
            this.Property(t => t.action_taken).HasColumnName("action_taken").HasMaxLength(200);
            this.Property(t => t.notes).HasColumnName("notes").HasMaxLength(500);
            this.Property(t => t.processed_at).HasColumnName("processed_at");
            this.Property(t => t.created_at).HasColumnName("created_at");
            this.Property(t => t.updated_at).HasColumnName("updated_at");
        }
    }
}
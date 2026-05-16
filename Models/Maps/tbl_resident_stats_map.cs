using System.Data.Entity.ModelConfiguration;
using MySystem.Models.Tables;

namespace MySystem.Models.Maps
{
    public class tbl_resident_stats_map : EntityTypeConfiguration<tbl_resident_stats_model>
    {
        public tbl_resident_stats_map()
        {
            this.ToTable("tbl_resident_stats");
            this.HasKey(t => t.resident_stat_id);
            this.Property(t => t.user_id);
            this.Property(t => t.total_requests);
            this.Property(t => t.pending_count);
            this.Property(t => t.completed_count);
            this.Property(t => t.rejected_count);
            this.Property(t => t.last_updated);
            this.Property(t => t.stats_date);
            this.Property(t => t.created_at);
            this.Property(t => t.updated_at);
        }
    }
}
using System;
using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models.Tables

{
    public class tbl_resident_stats_model
    {
        public int resident_stat_id { get; set; }
        public int user_id { get; set; }
        public int total_requests { get; set; }
        public int pending_count { get; set; }
        public int completed_count { get; set; }
        public int rejected_count { get; set; }
        public DateTime last_updated { get; set; }
        public DateTime stats_date { get; set; }
        public DateTime created_at { get; set; }
        public DateTime updated_at { get; set; }
    }
}
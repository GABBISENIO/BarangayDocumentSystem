using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models.Tables
{
    public class tbl_dashboardstats_model
    {
        public int stats_id { get; set; }
        public int admin_id { get; set; }
        public int total_requests { get; set; }
        public int pending_count { get; set; }
        public int completed_count { get; set; }
        public DateTime last_updated { get; set; }
        public DateTime stats_date { get; set; }
        public DateTime created_at { get; set; }
        public DateTime updated_at { get; set; }
        public int rejected_count { get; set; }
        public int residents_count { get; set; }
    }
}
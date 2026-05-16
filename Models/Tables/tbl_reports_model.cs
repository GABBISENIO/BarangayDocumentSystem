using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models.Tables
{
    public class tbl_reports_model
    {
        public int report_id { get; set; }
        public int admin_id { get; set; }
        public string report_type { get; set; }
        public DateTime date_from { get; set; }
        public DateTime date_to { get; set; }
        public string content { get; set; }
        public DateTime generated_at { get; set; }
        public DateTime? created_at { get; set; }   // nullable
        public DateTime? updated_at { get; set; }   // nullable
    }
}
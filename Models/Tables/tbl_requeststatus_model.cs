using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models.Tables
{
    public class tbl_requeststatus_model
    {
        public int status_id { get; set; }
        public string status_name { get; set; }
        public string color_code { get; set; }
        public string description { get; set; }
        public int sort_order { get; set; }
        public int is_active { get; set; }
        public DateTime? created_at { get; set; }  // ← Make nullable
        public DateTime? updated_at { get; set; }
    }
}
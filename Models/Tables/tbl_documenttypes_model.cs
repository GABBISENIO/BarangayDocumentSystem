using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models.Tables
{
    public class tbl_documenttypes_model
    {
        public int doc_type_id { get; set; }
        public int admin_id { get; set; }
        public string type_name { get; set; }
        public string description { get; set; }
        public string requirements { get; set; }
        public string processing_days { get; set; }  // Changed from int to string
        public string fee { get; set; }               // Changed from int to string
        public int is_active { get; set; }
        public DateTime created_at { get; set; }
        public DateTime updated_at { get; set; }
    }
}
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models.Tables
{
    public class tbl_requestprocessing_model
    {
        public int processing_id { get; set; }
        public int user_id { get; set; }
        public int admin_id { get; set; }
        public int status_id { get; set; }
        public string action_taken { get; set; }
        public string notes { get; set; }
        public DateTime processed_at { get; set; }
        public DateTime created_at { get; set; }
        public DateTime updated_at { get; set; }
       
    }
}
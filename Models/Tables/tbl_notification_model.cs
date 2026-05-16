using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models.Tables
{
    public class tbl_notification_model
    {
        public int notification_id { get; set; }
        public int? request_id { get; set; }   
        public int? user_id { get; set; }      
        public int? admin_id { get; set; }     
        public string title { get; set; }
        public string message { get; set; }
        public int is_read { get; set; }
        public DateTime? read_at { get; set; } 
        public DateTime sent_at { get; set; }
        public DateTime created_at { get; set; }
        public DateTime updated_at { get; set; }
    }
}
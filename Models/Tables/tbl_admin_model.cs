using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models.Tables
{
    public class tbl_admin_model
    {
        public int admin_id { get; set; }
        public int role_id { get; set; }
        public int is_active { get; set; }
        public string first_name { get; set; }
        public string last_name { get; set; }
        public string username { get; set; }
        public string password_hash { get; set; }
        public string email { get; set; }
        public string contact_number { get; set; }
        public DateTime created_at { get; set; }
        public DateTime updated_at { get; set; }
        public string login_type { get; set; }  // Add this line
        public DateTime? last_login { get; set; }
    }
}
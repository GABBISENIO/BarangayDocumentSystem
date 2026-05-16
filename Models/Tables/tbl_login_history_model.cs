using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace MySystem.Models.Tables
{
    [Table("tbl_login_history")]
    public class tbl_login_history_model
    {
        [Key]
        public int login_id { get; set; }
        public string username { get; set; }
        public string role_name { get; set; }
        public DateTime login_time { get; set; }
        public DateTime created_at { get; set; }
    }
}
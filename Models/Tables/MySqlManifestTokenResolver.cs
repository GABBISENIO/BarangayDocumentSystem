using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

using MySql.Data.MySqlClient;
using System.Data.Common;
using System.Data.Entity.Infrastructure;

namespace MySystem.Models
{
    public class MySqlManifestTokenResolver : IManifestTokenResolver
    {
        public string ResolveManifestToken(DbConnection connection)
        {
            // Force the token MariaDB returns — treat it as MySQL 5.7
            return "5.7";
        }
    }
}
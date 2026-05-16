using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models
{
    public class ChartDashboardStatsModel
    {
        public List<string> barLabels { get; set; }
        public List<string> barSeries { get; set; }
        public List<List<int>> barData { get; set; }
    }
}
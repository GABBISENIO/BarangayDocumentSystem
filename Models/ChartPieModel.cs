using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models
{
    public class ChartPieModel
    {
        public List<string> pieLabels { get; set; }
        public List<int> pieData { get; set; }
    }
}
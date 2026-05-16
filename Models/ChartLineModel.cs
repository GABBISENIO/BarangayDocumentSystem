using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace MySystem.Models
{
    public class ChartLineModel
    {
        public List<string> lineLabels { get; set; }
        public List<string> lineSeries { get; set; }
        public List<List<int>> lineData { get; set; }
    }
}
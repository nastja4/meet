import { ResponsiveContainer, PieChart, Pie, Tooltip, Label } from "recharts";

const GENRES = ['React', 'JavaScript', 'Node', 'jQuery', 'Angular'];

const renderLabel = ({ cx, cy, midAngle, outerRadius, percent, name }) => {
  const angle = -midAngle * Math.PI / 180;
  const radius = outerRadius + 12;
  const x = cx + radius * Math.cos(angle);
  const y = cy + radius * Math.sin(angle);

  return (
    <text x={x} y={y} fill="#2E2EFF" fontSize={14} textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
      {`${name} ${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const EventGenresChart = ({ events }) => {
  const data = GENRES
    .map((name) => ({
      name,
      value: events.filter((event) => event.summary.includes(name)).length,
    }))
    .filter((genre) => genre.value > 0);
  const total = data.reduce((sum, genre) => sum + genre.value, 0);

  return (
    <ResponsiveContainer width="99%" height={400}>
      <PieChart>
        <Pie
          dataKey="value"
          data={data}
          fill="#2E2EFF"
          innerRadius="38%"
          outerRadius="58%"
          stroke="white"
          strokeWidth={3}
          labelLine={false}
          label={renderLabel}
          isAnimationActive={false} // recharts hides the labels when its animation is interrupted
        >
          {total > 0 ? <Label value={total} position="center" dy={-8} fill="#2E2EFF" fontSize={32} /> : null}
          {total > 0 ? <Label value={total === 1 ? "event" : "events"} position="center" dy={18} fill="#555" fontSize={14} /> : null}
        </Pie>
        <Tooltip />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default EventGenresChart;

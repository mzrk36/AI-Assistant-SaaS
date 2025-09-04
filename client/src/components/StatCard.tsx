import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  icon: string;
  title: string;
  value: string | number;
  iconColor?: string;
}

export default function StatCard({ icon, title, value, iconColor = "text-primary" }: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-5 flex items-center space-x-4">
        <div className={`bg-primary/10 ${iconColor} p-3 rounded-full`}>
          <i className={`${icon} text-lg`}></i>
        </div>
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-2xl font-bold text-foreground" data-testid={`stat-${title.toLowerCase().replace(/\s+/g, '-')}`}>{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

import { FC, useState, useMemo } from "react";
import { useTransactions } from "@/hooks/useTransactions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Transaction } from "@/types/transaction";
import { Badge } from "@/components/ui/badge";
import {
  Coffee,
  ShoppingBag,
  Car,
  Home,
  Utensils,
  MoreHorizontal,
} from "lucide-react";

const getIcon = (iconName: string) => {
  const icons: Record<string, any> = {
    coffee: Coffee,
    shopping: ShoppingBag,
    transport: Car,
    home: Home,
    food: Utensils,
    other: MoreHorizontal,
  };
  return icons[iconName] || MoreHorizontal;
};

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  });
};

const HistoryPage: FC = () => {
  const { transactions } = useTransactions();
  const [activeCategory, setActiveCategory] = useState("all");
  const [timeFilter, setTimeFilter] = useState("all");

  const filteredTransactions = useMemo(() => {
    let filtered = transactions;

    if (activeCategory !== "all") {
      filtered = filtered.filter((t) => t.type === activeCategory);
    }

    if (timeFilter !== "all") {
      const now = new Date();
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const oneMonthAgo = new Date(
        now.getFullYear(),
        now.getMonth() - 1,
        now.getDate()
      );

      if (timeFilter === "weekly") {
        filtered = filtered.filter((t) => new Date(t.date) >= oneWeekAgo);
      } else if (timeFilter === "monthly") {
        filtered = filtered.filter((t) => new Date(t.date) >= oneMonthAgo);
      }
    }

    return filtered;
  }, [transactions, activeCategory, timeFilter]);

  return (
    <div className="space-y-6">
      <div className="pt-8 pb-2">
        <h1 className="text-2xl font-bold text-foreground">History</h1>
        <p className="text-muted-foreground">
          View and filter your transaction history
        </p>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button
            variant={activeCategory === "all" ? "secondary" : "ghost"}
            onClick={() => setActiveCategory("all")}
          >
            All
          </Button>
          <Button
            variant={activeCategory === "income" ? "secondary" : "ghost"}
            onClick={() => setActiveCategory("income")}
          >
            Income
          </Button>
          <Button
            variant={activeCategory === "expense" ? "secondary" : "ghost"}
            onClick={() => setActiveCategory("expense")}
          >
            Expense
          </Button>
        </div>
        <Select onValueChange={setTimeFilter} defaultValue="all">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by date" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Card className="p-4">
        <div className="space-y-3">
          {filteredTransactions.map((transaction: Transaction) => {
            const IconComponent = getIcon(transaction.category);
            return (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-full ${
                      transaction.type === "expense"
                        ? "bg-destructive-light"
                        : "bg-success-light"
                    }`}
                  >
                    <IconComponent
                      className={`h-4 w-4 ${
                        transaction.type === "expense"
                          ? "text-destructive"
                          : "text-success"
                      }`}
                    />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{transaction.category}</p>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(transaction.date)}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p
                    className={`font-semibold text-sm ${
                      transaction.type === "expense"
                        ? "text-destructive"
                        : "text-success"
                    }`}
                  >
                    {transaction.type === "expense" ? "-" : "+"}
                    {formatCurrency(Math.abs(transaction.amount))}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};

export default HistoryPage;

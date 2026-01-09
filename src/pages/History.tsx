import { useState, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Coffee, ShoppingBag, Car, Home, Utensils, MoreHorizontal } from "lucide-react";
import { useTransactions } from "@/hooks/useTransactions";
import { Transaction } from "@/types/transaction";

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

export const History = () => {
  const { transactions } = useTransactions();
  const [timeFilter, setTimeFilter] = useState('all'); // 'weekly', 'monthly', 'all'
  const [categoryFilter, setCategoryFilter] = useState('all'); // 'all', 'income', 'expense'

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    return transactions.filter(t => {
      const transactionDate = new Date(t.date);
      let timeMatch = false;
      if (timeFilter === 'all') {
        timeMatch = true;
      } else if (timeFilter === 'weekly') {
        const oneWeekAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
        timeMatch = transactionDate >= oneWeekAgo;
      } else if (timeFilter === 'monthly') {
        timeMatch = transactionDate.getMonth() === now.getMonth() && transactionDate.getFullYear() === now.getFullYear();
      }

      let categoryMatch = false;
      if (categoryFilter === 'all') {
        categoryMatch = true;
      } else {
        categoryMatch = t.type === categoryFilter;
      }

      return timeMatch && categoryMatch;
    });
  }, [transactions, timeFilter, categoryFilter]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="pt-8 pb-2">
        <h1 className="text-2xl font-bold text-foreground">Riwayat Transaksi</h1>
        <p className="text-muted-foreground">Lihat dan filter semua transaksi Anda</p>
      </div>

      {/* Filter Controls */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Button onClick={() => setTimeFilter('weekly')} variant={timeFilter === 'weekly' ? 'default' : 'outline'} size="sm">Mingguan</Button>
          <Button onClick={() => setTimeFilter('monthly')} variant={timeFilter === 'monthly' ? 'default' : 'outline'} size="sm">Bulanan</Button>
          <Button onClick={() => setTimeFilter('all')} variant={timeFilter === 'all' ? 'default' : 'outline'} size="sm">Semua</Button>
        </div>
        <Tabs value={categoryFilter} onValueChange={setCategoryFilter}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">Semua</TabsTrigger>
            <TabsTrigger value="income">Pemasukan</TabsTrigger>
            <TabsTrigger value="expense">Pengeluaran</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Card className="bg-gradient-card border-0 shadow-soft">
        <div className="p-4">
          <div className="space-y-3">
            {filteredTransactions.length > 0 ? filteredTransactions.map((transaction: Transaction) => {
              const IconComponent = getIcon(transaction.icon);
              return (
                <div key={transaction.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${transaction.type === 'expense' ? 'bg-destructive/10' : 'bg-success/10'}`}>
                      <IconComponent className={`h-4 w-4 ${transaction.type === 'expense' ? 'text-destructive' : 'text-success'}`} />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{transaction.title}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="text-xs">{transaction.category}</Badge>
                        <span className="text-xs text-muted-foreground">{formatDate(transaction.date)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold text-sm ${transaction.type === 'expense' ? 'text-destructive' : 'text-success'}`}>
                      {transaction.type === 'expense' ? '-' : '+'}
                      {formatCurrency(Math.abs(transaction.amount))}
                    </p>
                  </div>
                </div>
              );
            }) : (
              <p className="text-center text-muted-foreground py-8">Tidak ada transaksi yang cocok dengan filter.</p>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};
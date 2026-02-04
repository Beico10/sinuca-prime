'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Trophy, Users, Calendar, Plus, Settings } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Tournament {
  id: string;
  name: string;
  location: string;
  startDate: string;
  status: string;
  _count?: {
    players: number;
  };
}

export default function OrganizerDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (!isLoading && user?.role !== 'organizer' && user?.role !== 'master') {
      router.push('/');
      return;
    }

    if (isAuthenticated) {
      fetchTournaments();
    }
  }, [isAuthenticated, isLoading, user, router]);

  const fetchTournaments = async () => {
    try {
      const data = await api.get('/tournaments');
      // Filtra apenas torneios do organizador
      const myTournaments = data.filter((t: Tournament) => 
        user?.role === 'master' || t.status !== 'cancelled'
      );
      setTournaments(myTournaments);
    } catch (error) {
      console.error('Error fetching tournaments:', error);
    } finally {
      setIsLoadingData(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'success' | 'destructive' }> = {
      draft: { label: 'Rascunho', variant: 'secondary' },
      active: { label: 'Inscrições Abertas', variant: 'default' },
      in_progress: { label: 'Em Andamento', variant: 'success' },
      finished: { label: 'Finalizado', variant: 'destructive' },
      cancelled: { label: 'Cancelado', variant: 'destructive' },
    };
    
    const statusInfo = statusMap[status] || { label: status, variant: 'secondary' };
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  if (isLoading || isLoadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sinuca-green"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Painel do Organizador</h1>
            <p className="text-muted-foreground">
              Gerencie seus torneios e acompanhe inscrições
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <Link href="/organizador/torneio/novo">
              <Button className="bg-sinuca-green hover:bg-sinuca-green-light">
                <Plus className="h-4 w-4 mr-2" />
                Novo Torneio
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total de Torneios</p>
                  <p className="text-2xl font-bold">{tournaments.length}</p>
                </div>
                <Trophy className="h-8 w-8 text-sinuca-green" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Ativos</p>
                  <p className="text-2xl font-bold">
                    {tournaments.filter(t => t.status === 'active').length}
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Em Andamento</p>
                  <p className="text-2xl font-bold">
                    {tournaments.filter(t => t.status === 'in_progress').length}
                  </p>
                </div>
                <Users className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Finalizados</p>
                  <p className="text-2xl font-bold">
                    {tournaments.filter(t => t.status === 'finished').length}
                  </p>
                </div>
                <Trophy className="h-8 w-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tournaments List */}
        <Card>
          <CardHeader>
            <CardTitle>Meus Torneios</CardTitle>
            <CardDescription>
              Gerencie seus torneios
            </CardDescription>
          </CardHeader>
          <CardContent>
            {tournaments.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  Você ainda não tem torneios
                </h3>
                <p className="text-muted-foreground mb-4">
                  Crie seu primeiro torneio para começar
                </p>
                <Link href="/organizador/torneio/novo">
                  <Button className="bg-sinuca-green hover:bg-sinuca-green-light">
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Torneio
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {tournaments.map((tournament) => (
                  <div
                    key={tournament.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{tournament.name}</h3>
                        {getStatusBadge(tournament.status)}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {tournament.location} • {' '}
                        {format(new Date(tournament.startDate), "dd/MM/yyyy", { locale: ptBR })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/organizador/torneio/${tournament.id}`}>
                        <Button variant="outline" size="sm">
                          <Settings className="h-4 w-4 mr-2" />
                          Gerenciar
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
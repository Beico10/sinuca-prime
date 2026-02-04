'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Calendar, MapPin, Trophy, Users, Search } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Tournament {
  id: string;
  name: string;
  description?: string;
  location: string;
  startDate: string;
  status: string;
  prizeText?: string;
  maxPlayers?: number;
}

export default function TournamentsPage() {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [filteredTournaments, setFilteredTournaments] = useState<Tournament[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTournaments();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = tournaments.filter(t =>
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.location.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredTournaments(filtered);
    } else {
      setFilteredTournaments(tournaments);
    }
  }, [searchTerm, tournaments]);

  const fetchTournaments = async () => {
    try {
      const data = await api.get('/tournaments');
      setTournaments(data);
      setFilteredTournaments(data);
    } catch (error) {
      console.error('Error fetching tournaments:', error);
    } finally {
      setIsLoading(false);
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

  if (isLoading) {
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Torneios</h1>
          <p className="text-muted-foreground">
            Encontre e participe dos melhores torneios de sinuca
          </p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Buscar torneios por nome ou local..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Tournaments Grid */}
        {filteredTournaments.length === 0 ? (
          <div className="text-center py-12">
            <Trophy className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Nenhum torneio encontrado
            </h3>
            <p className="text-muted-foreground">
              {searchTerm 
                ? 'Tente buscar com outros termos' 
                : 'Não há torneios disponíveis no momento'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTournaments.map((tournament) => (
              <Link key={tournament.id} href={`/torneios/${tournament.id}`}>
                <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      {getStatusBadge(tournament.status)}
                    </div>
                    <CardTitle className="text-xl">{tournament.name}</CardTitle>
                    <CardDescription className="flex items-center mt-2">
                      <MapPin className="h-4 w-4 mr-1" />
                      {tournament.location}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center text-muted-foreground">
                        <Calendar className="h-4 w-4 mr-2" />
                        {format(new Date(tournament.startDate), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </div>
                      
                      {tournament.maxPlayers && (
                        <div className="flex items-center text-muted-foreground">
                          <Users className="h-4 w-4 mr-2" />
                          Máx. {tournament.maxPlayers} jogadores
                        </div>
                      )}
                      
                      {tournament.prizeText && (
                        <div className="flex items-center text-sinuca-green font-medium">
                          <Trophy className="h-4 w-4 mr-2" />
                          {tournament.prizeText}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
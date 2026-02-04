'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, MapPin, Trophy, Users, DollarSign, AlertCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAuthStore } from '@/store/auth-store';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

interface Tournament {
  id: string;
  name: string;
  description?: string;
  location: string;
  address?: string;
  startDate: string;
  endDate?: string;
  registrationDeadline?: string;
  status: string;
  prizeText?: string;
  entryFee?: number;
  pixKey?: string;
  maxPlayers?: number;
  featureFlags: {
    publicPredictions: boolean;
    registrationExternalPayment: boolean;
  };
}

interface Player {
  id: string;
  userId: string;
  name: string;
  city?: string;
  state?: string;
  status: string;
  ranking?: number;
}

interface Match {
  id: string;
  round: number;
  roundName?: string;
  matchNumber: number;
  playerA?: { id: string; name: string };
  playerB?: { id: string; name: string };
  scoreA: number;
  scoreB: number;
  winnerId?: string;
  status: string;
}

export default function TournamentDetailPage() {
  const params = useParams();
  const { user, isAuthenticated } = useAuthStore();
  const { toast } = useToast();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    fetchTournamentData();
  }, [params.id]);

  const fetchTournamentData = async () => {
    try {
      const [tournamentData, playersData, matchesData] = await Promise.all([
        api.get(`/tournaments/${params.id}`),
        api.get(`/tournaments/${params.id}/players`),
        api.get(`/tournaments/${params.id}/matches`),
      ]);
      
      setTournament(tournamentData);
      setPlayers(playersData);
      setMatches(matchesData);
    } catch (error) {
      console.error('Error fetching tournament:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      toast({
        title: 'Login necessário',
        description: 'Faça login para se inscrever no torneio.',
      });
      return;
    }

    setIsRegistering(true);
    try {
      const response = await api.post('/players/register', {
        tournamentId: tournament?.id,
      });
      
      toast({
        title: 'Inscrição realizada!',
        description: response.message,
      });
      
      fetchTournamentData();
    } catch (error: any) {
      toast({
        title: 'Erro na inscrição',
        description: error.response?.data?.error?.message || 'Não foi possível realizar a inscrição',
        variant: 'destructive',
      });
    } finally {
      setIsRegistering(false);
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

  const isUserRegistered = players.some(p => p.userId === user?.id);
  const confirmedPlayers = players.filter(p => p.status === 'confirmed');

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-sinuca-green"></div>
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Torneio não encontrado</h1>
          <Link href="/torneios">
            <Button variant="outline">Voltar para torneios</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {getStatusBadge(tournament.status)}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">{tournament.name}</h1>
          <p className="text-muted-foreground flex items-center">
            <MapPin className="h-5 w-5 mr-1" />
            {tournament.location}
            {tournament.address && ` - ${tournament.address}`}
          </p>
        </div>

        {/* Info Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-sinuca-green mr-2" />
                <div>
                  <p className="text-sm text-muted-foreground">Data</p>
                  <p className="font-medium">
                    {format(new Date(tournament.startDate), "dd/MM/yyyy", { locale: ptBR })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center">
                <Users className="h-5 w-5 text-sinuca-green mr-2" />
                <div>
                  <p className="text-sm text-muted-foreground">Jogadores</p>
                  <p className="font-medium">
                    {confirmedPlayers.length}
                    {tournament.maxPlayers && ` / ${tournament.maxPlayers}`}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {tournament.entryFee !== undefined && tournament.entryFee > 0 && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <DollarSign className="h-5 w-5 text-sinuca-green mr-2" />
                  <div>
                    <p className="text-sm text-muted-foreground">Inscrição</p>
                    <p className="font-medium">
                      R$ {(tournament.entryFee / 100).toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {tournament.prizeText && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <Trophy className="h-5 w-5 text-sinuca-gold mr-2" />
                  <div>
                    <p className="text-sm text-muted-foreground">Premiação</p>
                    <p className="font-medium">{tournament.prizeText}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Registration Button */}
        {tournament.status === 'active' && !isUserRegistered && (
          <div className="mb-8">
            <Card className="bg-sinuca-green/5 border-sinuca-green">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-1">Quer participar deste torneio?</h3>
                    <p className="text-sm text-muted-foreground">
                      Inscreva-se agora e garanta sua vaga!
                    </p>
                  </div>
                  <Button
                    onClick={handleRegister}
                    disabled={isRegistering}
                    className="bg-sinuca-green hover:bg-sinuca-green-light"
                  >
                    {isRegistering ? 'Processando...' : 'Inscrever-se'}
                  </Button>
                </div>
                
                {tournament.entryFee !== undefined && tournament.entryFee > 0 && (
                  <div className="mt-4 p-4 bg-yellow-50 rounded-lg">
                    <div className="flex items-start">
                      <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                      <div className="text-sm text-yellow-800">
                        <p className="font-medium mb-1">Pagamento via Pix externo</p>
                        <p>
                          Após se inscrever, você deverá realizar o pagamento via Pix 
                          diretamente para o organizador. A plataforma não recebe, não intermedia 
                          e não garante pagamentos realizados via Pix.
                        </p>
                        {tournament.pixKey && (
                          <p className="mt-2">
                            <strong>Chave Pix:</strong> {tournament.pixKey}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {isUserRegistered && (
          <div className="mb-8">
            <Card className="bg-green-50 border-green-200">
              <CardContent className="pt-6">
                <p className="text-green-800 font-medium">
                  ✅ Você está inscrito neste torneio!
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tabs */}
        <Tabs defaultValue="players" className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-3">
            <TabsTrigger value="players">Jogadores</TabsTrigger>
            <TabsTrigger value="bracket">Chaveamento</TabsTrigger>
            <TabsTrigger value="info">Informações</TabsTrigger>
          </TabsList>

          <TabsContent value="players" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Jogadores Inscritos</CardTitle>
                <CardDescription>
                  {confirmedPlayers.length} jogadores confirmados
                </CardDescription>
              </CardHeader>
              <CardContent>
                {confirmedPlayers.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Nenhum jogador confirmado ainda
                  </p>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {confirmedPlayers.map((player) => (
                      <div
                        key={player.id}
                        className="flex items-center p-3 bg-muted rounded-lg"
                      >
                        <div className="w-10 h-10 rounded-full bg-sinuca-green text-white flex items-center justify-center font-bold mr-3">
                          {player.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{player.name}</p>
                          {(player.city || player.state) && (
                            <p className="text-sm text-muted-foreground">
                              {player.city}{player.state && `, ${player.state}`}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bracket" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Chaveamento</CardTitle>
                <CardDescription>
                  Acompanhe as partidas do torneio
                </CardDescription>
              </CardHeader>
              <CardContent>
                {matches.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    Chaveamento ainda não gerado
                  </p>
                ) : (
                  <div className="space-y-4">
                    {Array.from(new Set(matches.map(m => m.round))).map(round => (
                      <div key={round}>
                        <h4 className="font-semibold mb-2">
                          {matches.find(m => m.round === round)?.roundName || `Rodada ${round}`}
                        </h4>
                        <div className="grid md:grid-cols-2 gap-4">
                          {matches.filter(m => m.round === round).map(match => (
                            <div
                              key={match.id}
                              className="p-4 border rounded-lg"
                            >
                              <div className="flex justify-between items-center">
                                <div className="flex-1">
                                  <p className={match.winnerId === match.playerA?.id ? 'font-bold text-sinuca-green' : ''}>
                                    {match.playerA?.name || 'Aguardando...'}
                                  </p>
                                </div>
                                <div className="px-4 font-bold text-lg">
                                  {match.scoreA} - {match.scoreB}
                                </div>
                                <div className="flex-1 text-right">
                                  <p className={match.winnerId === match.playerB?.id ? 'font-bold text-sinuca-green' : ''}>
                                    {match.playerB?.name || 'Aguardando...'}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="info" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Informações do Torneio</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {tournament.description && (
                  <div>
                    <h4 className="font-semibold mb-1">Descrição</h4>
                    <p className="text-muted-foreground">{tournament.description}</p>
                  </div>
                )}
                
                <div>
                  <h4 className="font-semibold mb-1">Local</h4>
                  <p className="text-muted-foreground">{tournament.location}</p>
                  {tournament.address && (
                    <p className="text-muted-foreground">{tournament.address}</p>
                  )}
                </div>

                {tournament.registrationDeadline && (
                  <div>
                    <h4 className="font-semibold mb-1">Prazo de Inscrição</h4>
                    <p className="text-muted-foreground">
                      {format(new Date(tournament.registrationDeadline), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}
                    </p>
                  </div>
                )}

                {tournament.endDate && (
                  <div>
                    <h4 className="font-semibold mb-1">Data de Término</h4>
                    <p className="text-muted-foreground">
                      {format(new Date(tournament.endDate), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
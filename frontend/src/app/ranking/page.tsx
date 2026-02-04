'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award } from 'lucide-react';

interface LeaderboardEntry {
  userId: string;
  totalPoints: number;
  correctBets: number;
  user?: {
    name: string;
  };
}

export default function RankingPage() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const data = await api.get('/bets/leaderboard');
      setLeaderboard(data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="h-6 w-6 text-yellow-500" />;
      case 1:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 2:
        return <Award className="h-6 w-6 text-amber-600" />;
      default:
        return <span className="text-lg font-bold text-gray-400">#{index + 1}</span>;
    }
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
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Ranking de Palpiteiros</h1>
          <p className="text-muted-foreground">
            Os melhores palpiteiros da plataforma
          </p>
        </div>

        {/* Podium */}
        {leaderboard.length >= 3 && (
          <div className="flex justify-center items-end gap-4 mb-12">
            {/* 2nd Place */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mb-2">
                <Medal className="h-10 w-10 text-gray-400" />
              </div>
              <p className="font-semibold text-center">{leaderboard[1]?.user?.name || 'Anônimo'}</p>
              <Badge variant="secondary">{leaderboard[1]?.totalPoints} pts</Badge>
              <div className="w-24 h-24 bg-gray-200 rounded-t-lg mt-2 flex items-center justify-center">
                <span className="text-2xl font-bold text-gray-500">2º</span>
              </div>
            </div>

            {/* 1st Place */}
            <div className="flex flex-col items-center">
              <div className="w-24 h-24 rounded-full bg-yellow-100 flex items-center justify-center mb-2 border-4 border-yellow-400">
                <Trophy className="h-12 w-12 text-yellow-500" />
              </div>
              <p className="font-semibold text-center text-lg">{leaderboard[0]?.user?.name || 'Anônimo'}</p>
              <Badge className="bg-yellow-500">{leaderboard[0]?.totalPoints} pts</Badge>
              <div className="w-28 h-32 bg-yellow-100 rounded-t-lg mt-2 flex items-center justify-center border-t-4 border-x-4 border-yellow-400">
                <span className="text-3xl font-bold text-yellow-600">1º</span>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mb-2">
                <Award className="h-10 w-10 text-amber-600" />
              </div>
              <p className="font-semibold text-center">{leaderboard[2]?.user?.name || 'Anônimo'}</p>
              <Badge variant="secondary">{leaderboard[2]?.totalPoints} pts</Badge>
              <div className="w-24 h-16 bg-amber-100 rounded-t-lg mt-2 flex items-center justify-center">
                <span className="text-2xl font-bold text-amber-600">3º</span>
              </div>
            </div>
          </div>
        )}

        {/* Full Ranking */}
        <Card>
          <CardHeader>
            <CardTitle>Ranking Completo</CardTitle>
            <CardDescription>
              Todos os palpiteiros da plataforma
            </CardDescription>
          </CardHeader>
          <CardContent>
            {leaderboard.length === 0 ? (
              <div className="text-center py-8">
                <Trophy className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum palpite registrado ainda</p>
              </div>
            ) : (
              <div className="space-y-2">
                {leaderboard.map((entry, index) => (
                  <div
                    key={entry.userId}
                    className={`flex items-center p-4 rounded-lg ${
                      index < 3 ? 'bg-sinuca-green/5' : 'hover:bg-muted'
                    }`}
                  >
                    <div className="w-12 flex justify-center">
                      {getRankIcon(index)}
                    </div>
                    <div className="flex-1 ml-4">
                      <p className="font-semibold">{entry.user?.name || 'Anônimo'}</p>
                      <p className="text-sm text-muted-foreground">
                        {entry.correctBets} palpites corretos
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-sinuca-green">
                        {entry.totalPoints}
                      </p>
                      <p className="text-xs text-muted-foreground">pontos</p>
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
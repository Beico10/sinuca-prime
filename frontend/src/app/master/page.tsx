'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth-store';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Trophy, 
  Users, 
  CreditCard, 
  Link as LinkIcon, 
  Plus, 
  Copy,
  Check
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Credit {
  id: string;
  status: string;
  createdAt: string;
  expiresAt?: string;
  usedById?: string;
  usedAt?: string;
}

interface TournamentLink {
  id: string;
  token: string;
  creditId: string;
  status: string;
  expiresAt?: string;
  url: string;
}

export default function MasterDashboardPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const { toast } = useToast();
  const [credits, setCredits] = useState<Credit[]>([]);
  const [links, setLinks] = useState<TournamentLink[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
      return;
    }

    if (!isLoading && user?.role !== 'master') {
      router.push('/');
      return;
    }

    if (isAuthenticated && user?.role === 'master') {
      fetchData();
    }
  }, [isAuthenticated, isLoading, user, router]);

  const fetchData = async () => {
    try {
      const [creditsData, linksData] = await Promise.all([
        api.get('/credits'),
        api.get('/credits/links'),
      ]);
      setCredits(creditsData);
      setLinks(linksData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleCreateCredit = async () => {
    try {
      await api.post('/credits', {});
      toast({
        title: 'Crédito criado!',
        description: 'Novo crédito criado com sucesso.',
      });
      fetchData();
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.response?.data?.error?.message || 'Não foi possível criar o crédito',
        variant: 'destructive',
      });
    }
  };

  const handleGenerateLink = async (creditId: string) => {
    try {
      const response = await api.post('/credits/links', { creditId });
      toast({
        title: 'Link gerado!',
        description: 'Link de torneio gerado com sucesso.',
      });
      fetchData();
    } catch (error: any) {
      toast({
        title: 'Erro',
        description: error.response?.data?.error?.message || 'Não foi possível gerar o link',
        variant: 'destructive',
      });
    }
  };

  const copyToClipboard = (url: string, linkId: string) => {
    navigator.clipboard.writeText(url);
    setCopiedLink(linkId);
    toast({
      title: 'Link copiado!',
      description: 'O link foi copiado para a área de transferência.',
    });
    setTimeout(() => setCopiedLink(null), 2000);
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'success' | 'destructive' }> = {
      available: { label: 'Disponível', variant: 'success' },
      used: { label: 'Usado', variant: 'destructive' },
      expired: { label: 'Expirado', variant: 'secondary' },
      active: { label: 'Ativo', variant: 'success' },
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

  const availableCredits = credits.filter(c => c.status === 'available');
  const usedCredits = credits.filter(c => c.status === 'used');
  const activeLinks = links.filter(l => l.status === 'active');

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Painel Master</h1>
          <p className="text-muted-foreground">
            Gerencie créditos, links e acompanhe a plataforma
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Créditos Disponíveis</p>
                  <p className="text-2xl font-bold">{availableCredits.length}</p>
                </div>
                <CreditCard className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Créditos Usados</p>
                  <p className="text-2xl font-bold">{usedCredits.length}</p>
                </div>
                <CreditCard className="h-8 w-8 text-gray-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Links Ativos</p>
                  <p className="text-2xl font-bold">{activeLinks.length}</p>
                </div>
                <LinkIcon className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total de Links</p>
                  <p className="text-2xl font-bold">{links.length}</p>
                </div>
                <LinkIcon className="h-8 w-8 text-sinuca-green" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="credits" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="credits">Créditos</TabsTrigger>
            <TabsTrigger value="links">Links</TabsTrigger>
          </TabsList>

          <TabsContent value="credits" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Créditos</CardTitle>
                  <CardDescription>
                    Gerencie os créditos para criação de torneios
                  </CardDescription>
                </div>
                <Button onClick={handleCreateCredit} className="bg-sinuca-green hover:bg-sinuca-green-light">
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Crédito
                </Button>
              </CardHeader>
              <CardContent>
                {credits.length === 0 ? (
                  <div className="text-center py-8">
                    <CreditCard className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-muted-foreground">Nenhum crédito criado ainda</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {credits.map((credit) => (
                      <div
                        key={credit.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm">{credit.id.slice(0, 8)}...</span>
                            {getStatusBadge(credit.status)}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Criado em {format(new Date(credit.createdAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                          </p>
                          {credit.usedAt && (
                            <p className="text-sm text-muted-foreground">
                              Usado em {format(new Date(credit.usedAt), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                            </p>
                          )}
                        </div>
                        {credit.status === 'available' && !links.find(l => l.creditId === credit.id) && (
                          <Button
                            size="sm"
                            onClick={() => handleGenerateLink(credit.id)}
                          >
                            <LinkIcon className="h-4 w-4 mr-2" />
                            Gerar Link
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="links" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Links de Torneio</CardTitle>
                <CardDescription>
                  Links gerados para distribuição aos organizadores
                </CardDescription>
              </CardHeader>
              <CardContent>
                {links.length === 0 ? (
                  <div className="text-center py-8">
                    <LinkIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-muted-foreground">Nenhum link gerado ainda</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {links.map((link) => (
                      <div
                        key={link.id}
                        className="p-4 border rounded-lg"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-sm">{link.token.slice(0, 16)}...</span>
                            {getStatusBadge(link.status)}
                          </div>
                          {link.status === 'active' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => copyToClipboard(link.url, link.id)}
                            >
                              {copiedLink === link.id ? (
                                <>
                                  <Check className="h-4 w-4 mr-2" />
                                  Copiado
                                </>
                              ) : (
                                <>
                                  <Copy className="h-4 w-4 mr-2" />
                                  Copiar Link
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">
                          {link.url}
                        </p>
                      </div>
                    ))}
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
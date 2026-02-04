import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Users, Target, Shield } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="felt-bg py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            Plataforma Prime de
            <span className="text-sinuca-gold block">Torneios de Sinuca</span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
            A infraestrutura digital definitiva para profissionalizar torneios de sinuca no Brasil. 
            Inscrições, chaveamento, placares e palpites em um só lugar.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/torneios">
              <Button size="lg" className="bg-sinuca-gold text-sinuca-green hover:bg-sinuca-gold/90">
                <Trophy className="mr-2 h-5 w-5" />
                Ver Torneios
              </Button>
            </Link>
            <Link href="/cadastro">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                <Users className="mr-2 h-5 w-5" />
                Criar Conta
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-background">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Por que usar a <span className="text-sinuca-green">Prime Sinuca</span>?
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <Trophy className="h-10 w-10 text-sinuca-green mb-2" />
                <CardTitle>Gestão Completa</CardTitle>
                <CardDescription>
                  Controle total do torneio: inscrições, chaveamento, partidas e resultados.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-10 w-10 text-sinuca-green mb-2" />
                <CardTitle>Inscrições Online</CardTitle>
                <CardDescription>
                  Jogadores se inscrevem diretamente na plataforma. Sem planilhas complicadas.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Target className="h-10 w-10 text-sinuca-green mb-2" />
                <CardTitle>Chaveamento Automático</CardTitle>
                <CardDescription>
                  Sistema inteligente gera confrontos automaticamente. Avanço de vencedores automático.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="h-10 w-10 text-sinuca-green mb-2" />
                <CardTitle>Palpites e Engajamento</CardTitle>
                <CardDescription>
                  Torcedores fazem palpites e acompanham o torneio. Mais audiência para seu evento.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-16 px-4 bg-muted">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Como Funciona
          </h2>
          
          <div className="space-y-8">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-sinuca-green text-white flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Organizador recebe um link</h3>
                <p className="text-muted-foreground">
                  O Master da plataforma gera um crédito e um link único para o organizador criar seu torneio.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-sinuca-green text-white flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Configura o torneio</h3>
                <p className="text-muted-foreground">
                  O organizador define nome, local, data, valor da inscrição e premiação.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-sinuca-green text-white flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Jogadores se inscrevem</h3>
                <p className="text-muted-foreground">
                  Os jogadores criam conta, se inscrevem no torneio e pagam via Pix (fora da plataforma).
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-sinuca-green text-white flex items-center justify-center font-bold">
                4
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Chaveamento e disputa</h3>
                <p className="text-muted-foreground">
                  O sistema gera o chaveamento automaticamente. O organizador atualiza os placares e o sistema avança os vencedores.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 bg-sinuca-green">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Pronto para profissionalizar seus torneios?
          </h2>
          <p className="text-gray-300 mb-8">
            Junte-se à plataforma que está revolucionando a organização de torneios de sinuca no Brasil.
          </p>
          <Link href="/cadastro">
            <Button size="lg" className="bg-sinuca-gold text-sinuca-green hover:bg-sinuca-gold/90">
              Começar Agora
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-sinuca-felt py-8 px-4">
        <div className="max-w-6xl mx-auto text-center text-gray-400">
          <p className="mb-2">
            © 2024 Plataforma Prime de Torneios de Sinuca. Todos os direitos reservados.
          </p>
          <p className="text-sm">
            A plataforma não recebe, não intermedia e não garante pagamentos realizados via Pix.
          </p>
        </div>
      </footer>
    </div>
  );
}
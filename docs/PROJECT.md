# Sorteador Inteligente de Times de Futebol

## 1) Analise do estado atual

O repositorio esta no estado inicial do Next.js App Router com TypeScript e Tailwind.

- Sem regras de negocio implementadas.
- Sem estrutura por dominio.
- Persistencia ainda nao definida.
- Ponto positivo: base leve e pronta para crescer com arquitetura modular.

## 2) Arquitetura ideal

### Principios

- Frontend-only (sem backend e sem banco).
- Persistencia local com LocalStorage encapsulada por repositorios.
- Separacao clara entre dominio (regras) e interface (React).
- SOLID aplicado nas camadas de dominio e aplicacao.
- Estrutura orientada a features para escalar sem virar pasta utilitaria gigante.

### Estilo arquitetural sugerido

Combinar:

- Clean Architecture (domain, application, infrastructure, presentation).
- Modular Monolith no frontend (cada feature com fronteiras claras).
- Ports and Adapters (repositorio como porta, LocalStorage como adapter).

## 3) Estrutura completa de diretorios

```text
.
|-- app/
|   |-- (public)/
|   |   |-- layout.tsx
|   |   |-- page.tsx
|   |
|   |-- jogadores/
|   |   |-- page.tsx
|   |   |-- novo/page.tsx
|   |   |-- [jogadorId]/page.tsx
|   |
|   |-- escalacao/
|   |   |-- page.tsx
|   |
|   |-- sorteio/
|   |   |-- page.tsx
|   |
|   |-- dashboard/
|   |   |-- page.tsx
|   |
|   |-- api/                # opcional para futuro (route handlers locais)
|   |-- globals.css
|   |-- layout.tsx
|
|-- src/
|   |-- core/
|   |   |-- domain/
|   |   |   |-- entities/
|   |   |   |   |-- Player.ts
|   |   |   |   |-- MatchDay.ts
|   |   |   |   |-- Team.ts
|   |   |   |-- value-objects/
|   |   |   |   |-- PlayerAttributes.ts
|   |   |   |   |-- PlayerScore.ts
|   |   |   |-- services/
|   |   |   |   |-- TeamBalancerService.ts
|   |   |   |-- repositories/
|   |   |   |   |-- PlayerRepository.ts
|   |   |   |   |-- LineupRepository.ts
|   |   |   |-- errors/
|   |   |
|   |   |-- application/
|   |   |   |-- use-cases/
|   |   |   |   |-- jogadores/
|   |   |   |   |   |-- CreatePlayerUseCase.ts
|   |   |   |   |   |-- UpdatePlayerUseCase.ts
|   |   |   |   |   |-- ListPlayersUseCase.ts
|   |   |   |   |-- forca/
|   |   |   |   |   |-- CalculatePlayerStrengthUseCase.ts
|   |   |   |   |-- escalacao/
|   |   |   |   |   |-- BuildLineupUseCase.ts
|   |   |   |   |-- sorteio/
|   |   |   |   |   |-- DrawBalancedTeamsUseCase.ts
|   |   |   |   |-- dashboard/
|   |   |   |   |   |-- GetDashboardMetricsUseCase.ts
|   |   |   |-- dto/
|   |   |   |-- mappers/
|   |   |
|   |   |-- infrastructure/
|   |   |   |-- storage/
|   |   |   |   |-- LocalStorageClient.ts
|   |   |   |   |-- LocalStorageKeys.ts
|   |   |   |-- repositories/
|   |   |   |   |-- LocalStoragePlayerRepository.ts
|   |   |   |   |-- LocalStorageLineupRepository.ts
|   |   |   |-- serializers/
|   |   |
|   |   |-- presentation/
|   |   |   |-- hooks/
|   |   |   |   |-- usePlayers.ts
|   |   |   |   |-- useTeamDraw.ts
|   |   |   |-- state/
|   |   |   |   |-- players.store.ts
|   |   |   |   |-- lineup.store.ts
|   |   |   |-- view-models/
|   |   |
|   |   |-- shared/
|   |       |-- types/
|   |       |-- utils/
|   |       |-- constants/
|   |       |-- validators/
|   |
|   |-- modules/
|   |   |-- jogadores/
|   |   |   |-- components/
|   |   |   |-- forms/
|   |   |   |-- schema/
|   |   |   |-- pages/
|   |   |
|   |   |-- forca/
|   |   |   |-- components/
|   |   |   |-- calculators/
|   |   |
|   |   |-- escalacao/
|   |   |   |-- components/
|   |   |   |-- selectors/
|   |   |
|   |   |-- sorteio/
|   |   |   |-- components/
|   |   |   |-- algorithms/
|   |   |
|   |   |-- dashboard/
|   |       |-- components/
|   |       |-- charts/
|   |
|   |-- components/
|   |   |-- ui/
|   |   |-- layout/
|   |
|   |-- config/
|   |   |-- env.ts
|   |   |-- app.config.ts
|   |
|   |-- styles/
|   |
|   |-- tests/
|       |-- unit/
|       |-- integration/
|       |-- e2e/
|
|-- docs/
|   |-- PROJECT.md
|   |-- ADR/
|       |-- 0001-arquitetura-clean-frontend.md
|       |-- 0002-persistencia-localstorage.md
|
|-- public/
|-- package.json
|-- tsconfig.json
|-- eslint.config.mjs
|-- next.config.ts
```

## 4) Responsabilidade de cada camada/pasta

### app/

- Rotas do Next.js App Router.
- Compoe layout e paginas.
- Nao deve conter regra de negocio complexa.

### src/core/domain/

- Coracao da regra de negocio.
- Entidades (Player, Team, MatchDay).
- Value Objects para validacoes e invariantes.
- Interfaces de repositorio (contratos).
- Servicos de dominio com regras puras (ex: balanceamento).

### src/core/application/

- Casos de uso da aplicacao.
- Orquestra entidades e repositorios.
- Nao conhece React nem LocalStorage diretamente.
- Trabalha com DTOs e mappers para entrada/saida.

### src/core/infrastructure/

- Implementacoes tecnicas dos contratos.
- Adapter de LocalStorage.
- Serializacao/deserializacao dos dados.
- Ponto de troca futura para API/DB sem quebrar dominio.

### src/core/presentation/

- Adaptacao para UI.
- Hooks para integrar casos de uso com componentes.
- Estado de tela (store/view-model).

### src/modules/

- Organizacao por feature.
- Componentes e comportamentos da feature (jogadores, sorteio etc.).
- Ajuda escalar time e codigo por contexto de negocio.

### src/components/

- Componentes compartilhados de UI e layout.
- Sem acoplamento com regra de negocio especifica.

### src/shared/

- Tipos, constantes, utilitarios e validadores genericos.
- Deve permanecer enxuto para evitar virar "lixo global".

### src/tests/

- Unitarios: dominio e casos de uso.
- Integracao: fluxo de hooks com repositorios fake/real.
- E2E: fluxo de usuario nas paginas principais.

### docs/ADR/

- Registro de decisoes arquiteturais.
- Facilita onboarding e manutencao de longo prazo.

## 5) Padroes para escalabilidade futura

- Definir contratos de repositorio no dominio e implementar adapters na infraestrutura.
- Manter casos de uso pequenos, com uma responsabilidade.
- Evitar regra de negocio dentro de componentes React.
- Criar "composition root" para instanciar dependencias (injeccao manual simples).
- Adotar estrategia de versionamento de dados no LocalStorage.
- Introduzir telemetria local (eventos de uso) para evolucao de produto.
- Padronizar validacao de entrada com schemas por feature.
- Criar testes unitarios para algoritmos de forca e sorteio (parte mais critica).

## 6) Mapeamento dos modulos funcionais

### Cadastro de jogadores

- Entidade Player.
- Casos de uso: criar, editar, remover, listar.
- Persistencia: PlayerRepository + LocalStorage adapter.

### Calculo de forca

- Value Objects para atributos (tecnica, fisico, defesa, ataque, intensidade).
- Use case de calculo de score ponderado.
- Regras de ponderacao centralizadas e testadas.

### Escalacao do dia

- Selecao de disponiveis.
- Restricoes (lesao, atraso, posicao preferida).
- Use case para montar lista apta ao sorteio.

### Sorteio inteligente de times

- Servico de dominio TeamBalancerService.
- Algoritmo com objetivo: minimizar diferenca de forca total entre times.
- Regras adicionais: distribuir goleiros e evitar concentracao de amigos no mesmo time.

### Dashboard

- Metricas agregadas (media de forca, distribuicao por posicao, historico de jogos).
- Use case proprio para agregacao.
- Componentes de visualizacao desacoplados de calculo.

## 7) Convencoes recomendadas

- Nomes de arquivos em ingles tecnico.
- Nomes de features de negocio podem seguir portugues no roteamento se desejado.
- Tipagem explicita em fronteiras (DTOs, repositorios, hooks publicos).
- Erros de dominio com tipos proprios (ex: PlayerAlreadyExistsError).

## 8) Evolucao sem quebrar a base

Quando chegar a hora de adicionar backend:

- manter interfaces de repositorio no dominio;
- criar novos adapters HTTP em infrastructure/repositories;
- trocar injecao no composition root;
- preservar casos de uso e UI com minima mudanca.

Essa abordagem permite crescer com seguranca, mantendo regras de negocio estaveis e a interface evoluindo de forma independente.

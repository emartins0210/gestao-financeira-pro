# 🚀 GUIA DE DEPLOY - GESTOR FINANCEIRO PRO NA VPS CONTABO

## INFORMAÇÕES DA VPS
- **IP:** 84.247.136.193
- **SO:** Linux
- **Tipo:** Cloud VPS 20 SSD
- **Espaço:** 200GB
- **Usuário:** root
- **Acesso:** SSH + VNC

---

## PASSO 1: CONECTAR À VPS VIA SSH

```bash
ssh root@84.247.136.193
```

Quando solicitado, use a senha que você definiu no painel Contabo.

---

## PASSO 2: INSTALAR DEPENDÊNCIAS

```bash
# Atualizar sistema
apt update && apt upgrade -y

# Instalar Node.js 22
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
apt install -y nodejs

# Instalar pnpm
npm install -g pnpm

# Instalar MySQL 8
apt install -y mysql-server

# Instalar Git
apt install -y git

# Instalar Nginx (reverse proxy)
apt install -y nginx

# Instalar PM2 (gerenciador de processos)
npm install -g pm2
```

---

## PASSO 3: CLONAR REPOSITÓRIO

```bash
cd /home
git clone <seu-repositorio-aqui> gestor_financeiro_pro
cd gestor_financeiro_pro
```

---

## PASSO 4: INSTALAR DEPENDÊNCIAS DO PROJETO

```bash
pnpm install
```

---

## PASSO 5: CONFIGURAR VARIÁVEIS DE AMBIENTE

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```
# Database
DATABASE_URL=mysql://root:sua_senha@localhost:3306/gestor_financeiro_pro

# JWT
JWT_SECRET=sua_chave_secreta_aqui

# OAuth
OAUTH_SERVER_URL=https://api.manus.im

# OpenAI
OPENAI_API_KEY=sk-proj-sua-chave-aqui

# WhatsApp
WHATSAPP_ACCESS_TOKEN=seu_token_aqui
WHATSAPP_PHONE_NUMBER_ID=19994294406
WHATSAPP_VERIFY_TOKEN=gestor_financeiro_pro_123

# Stripe
STRIPE_SECRET_KEY=sk_test_sua_chave_aqui
STRIPE_WEBHOOK_SECRET=whsec_sua_chave_aqui

# App
VITE_APP_TITLE=Gestor Financeiro Pro
VITE_APP_LOGO=/logo.png
NODE_ENV=production
PORT=3000
```

---

## PASSO 6: CONFIGURAR BANCO DE DADOS

```bash
# Entrar no MySQL
mysql -u root -p

# Criar banco de dados
CREATE DATABASE gestor_financeiro_pro;
CREATE USER 'gestor_user'@'localhost' IDENTIFIED BY 'sua_senha_forte';
GRANT ALL PRIVILEGES ON gestor_financeiro_pro.* TO 'gestor_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

---

## PASSO 7: EXECUTAR MIGRAÇÕES

```bash
pnpm run db:migrate
```

---

## PASSO 8: BUILD PARA PRODUÇÃO

```bash
pnpm run build
```

---

## PASSO 9: INICIAR COM PM2

```bash
# Iniciar aplicação
pm2 start "pnpm start" --name "gestor-financeiro-pro"

# Salvar configuração PM2
pm2 save

# Configurar para iniciar no boot
pm2 startup
```

---

## PASSO 10: CONFIGURAR NGINX COMO REVERSE PROXY

```bash
# Criar configuração do Nginx
cat > /etc/nginx/sites-available/gestor-financeiro-pro << 'NGINX'
server {
    listen 80;
    server_name 84.247.136.193;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
NGINX

# Ativar site
ln -s /etc/nginx/sites-available/gestor-financeiro-pro /etc/nginx/sites-enabled/

# Testar configuração
nginx -t

# Reiniciar Nginx
systemctl restart nginx
```

---

## PASSO 11: ACESSAR A APLICAÇÃO

Abra seu navegador e acesse:
```
http://84.247.136.193
```

---

## VERIFICAR LOGS

```bash
# Logs da aplicação
pm2 logs

# Logs do Nginx
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

---

## CONFIGURAR DOMÍNIO PERSONALIZADO

Se você tiver um domínio (ex: gestorfinanceiropro.com.br):

1. Apontar DNS para IP da VPS: 84.247.136.193
2. Atualizar configuração do Nginx com o domínio
3. Instalar SSL com Let's Encrypt:

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d gestorfinanceiropro.com.br
```

---

## TROUBLESHOOTING

**Porta 3000 já está em uso:**
```bash
lsof -i :3000
kill -9 <PID>
```

**Erro de conexão com banco de dados:**
```bash
mysql -u root -p -e "SELECT 1"
```

**Nginx não inicia:**
```bash
nginx -t
systemctl status nginx
```

---

**Pronto! Seu Gestor Financeiro Pro está rodando na VPS!** 🎉

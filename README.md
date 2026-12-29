# Order Processing Engine

Milestone 2, Praktikum DevOps Pertemuan 14: kesiapan Flash Sale (rilis v1.1.0).

## Arsitektur
    Pengguna -> Frontend (Nginx :8080) -> API (Express :3000) -> PostgreSQL
    API -> Redis (BullMQ) -> Worker -> PostgreSQL
    API, cAdvisor, node-exporter <- Prometheus (:9090) -> Alertmanager (:9093) -> Discord
    Grafana (:3001) membaca data dari Prometheus

## Alur Pipeline
Pull Request -> CI (tes, Docker build) + DevSecOps (Gitleaks, npm audit, Trivy)
-> Merge ke main -> Tag SemVer -> CD (simulasi deploy di runner GitHub)

## Struktur
- backend/ : API dan worker
- frontend/ : dashboard sederhana
- deployments/ : Docker Compose dan monitoring
- infra/ : Terraform dan Ansible (server lokal)
- .github/workflows/ : ci.yml, devsecops.yml, cd.yml

## Menjalankan
    cp deployments/.env.example deployments/.env
    # isi password di .env dan URL webhook di deployments/monitoring/discord_webhook
    docker compose -f deployments/docker-compose.yml up -d --build

## Tautan
- [RUNBOOK](RUNBOOK.md)
- [Bukti pengujian](docs/evidence/)
- [Pull Request #1](https://github.com/yosuatheo10-svg/order-processing-engine/pull/1)
- [GitHub Actions](https://github.com/yosuatheo10-svg/order-processing-engine/actions)
- [Tag rilis](https://github.com/yosuatheo10-svg/order-processing-engine/tags)

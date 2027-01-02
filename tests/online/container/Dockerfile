# GitHub Actions e2e 容器形态的 harness 镜像: tests/online/matrix_job.py 在其中以非 root uid 运行
# (无 systemd、无 sudo, 与在役容器主机形态一致)。按端传 build-args (见 .github/workflows/agent-e2e.yml):
#   py      BASE=python:3.12-bookworm                    APT="openssl procps"
#   js      BASE=node:20-bookworm                        APT="python3 python3-venv openssl procps"
#   go      BASE=golang:1.26-bookworm                    APT 同 js
#   java    BASE=maven:3.9-eclipse-temurin-17           APT 同 js
#   java11  BASE=maven:3.9-eclipse-temurin-11            APT 同 js
#
# Python 依赖 (py/requirements.txt + tests/online/requirements-ci.txt) 在构建期装进 /opt/venv:
# 需求文件一变即重建该层 (buildx gha 缓存); 运行期不再 pip —— 容器内以非 root 跑, /opt/venv 不可写。
ARG BASE=python:3.12-bookworm
FROM ${BASE}

ARG APT=""
ARG DEBIAN_FRONTEND=noninteractive
RUN if [ -n "${APT}" ]; then \
        apt-get update \
        && apt-get install -y --no-install-recommends ${APT} \
        && rm -rf /var/lib/apt/lists/*; \
    fi

# python 基础镜像自带 python3, 其余基础镜像的 python3 + venv 由 APT 装入
RUN python3 -m venv /opt/venv
ENV PATH=/opt/venv/bin:${PATH}

WORKDIR /ws
COPY py/requirements.txt tests/online/requirements-ci.txt /opt/kisama-req/
RUN python -m pip install --no-cache-dir -q --upgrade pip \
    && python -m pip install --no-cache-dir -q \
        -r /opt/kisama-req/requirements.txt \
        -r /opt/kisama-req/requirements-ci.txt

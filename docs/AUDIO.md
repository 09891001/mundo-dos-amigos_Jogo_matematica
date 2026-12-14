# Produção e validação do áudio

As falas são geradas antes da publicação, em português brasileiro, com Kokoro-82M v1.0 e voz `pf_dora`. Não há serviço pago em execução. Nomes personalizados usam a voz do dispositivo; o jogo não envia o nome para geração externa.

Os MP3 mono têm 24 kHz e 64 kbit/s. A geração normaliza o pico para 0,82, preserva pausas internas e retira somente silêncio das bordas. O catálogo registra texto, arquivo e duração. A voz do navegador é uma alternativa para arquivos indisponíveis, não a fonte principal.

Reprodução:

```text
node tools/voice-catalog.mjs
python -m venv .voice-env
.voice-env/Scripts/python -m pip install kokoro-onnx==0.6.1 soundfile==0.14.0 imageio-ffmpeg==0.8.2
.voice-env/Scripts/python tools/generate-voices.py
node tools/build-release.mjs
```

O gerador baixa o modelo aberto e as vozes para `voice-model/`. Essa pasta e o ambiente Python são somente de desenvolvimento e não devem ser publicados. O eSpeak do pacote de geração não é incluído no site. Ver `ATTRIBUTION.md` para origem e licenciamento.

As perguntas básicas são arquivos completos. Questões maiores usam números e operadores locais em sequência; o repertório completo vai até cem. A fila central impede falas simultâneas, cancela apenas o contexto substituído e usa conclusão única. A música é reduzida durante a voz e recuperada ao terminar ou cancelar.

A reprodução automatizada confirma decodificação e início/fim de fontes de áudio. Isso não prova qualidade subjetiva da interpretação nem saída por um alto-falante físico. A naturalidade, o volume percebido e a pronúncia no iPhone devem ser conferidos pelo responsável.

## Ampliação 2.1.0

Reutiliza modelo/ambiente existentes. Execute `node tools/expand-voices.mjs` antes do gerador para preservar o catálogo antigo e acrescentar os novos textos. `MUNDO_VOICE_MODEL_DIR` seleciona um cache já existente. `tools/music-library.py` gera 14 músicas e 24 efeitos originais. `tools/audit-audio.py` verifica duração, pico e energia, sem alegar escuta subjetiva. Nome arbitrário não é enviado a serviço remoto; síntese personalizada só usa vozes declaradas locais.

import sherpa_onnx as so
M='/tmp/voix/modele/'
def moteur(fils=1):
    c=so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=so.OfflineTtsSupertonicModelConfig(duration_predictor=M+'duration_predictor.onnx',text_encoder=M+'text_encoder.onnx',vector_estimator=M+'vector_estimator.onnx',vocoder=M+'vocoder.onnx',tts_json=M+'tts.json',unicode_indexer=M+'unicode_indexer.bin',voice_style=M+'voice.bin'),num_threads=fils))
    return so.OfflineTts(c)
def dire(t,texte,sid=0,vitesse=1.0,pas=10):
    g=so.GenerationConfig(); g.sid=sid; g.speed=vitesse; g.num_steps=pas; g.extra={'lang':'fr'}
    return t.generate(texte,g)

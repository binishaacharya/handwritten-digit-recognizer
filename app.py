from pathlib import Path
from PIL import Image
import streamlit as st
from model import load

st.set_page_config(page_title="Digit Recognizer", page_icon=Image.new("RGBA", (32, 32), (0, 0, 0, 0)), layout="wide")
root = Path(__file__).resolve().parent
st.markdown("""<style>
html,body,.stApp,[data-testid="stAppViewContainer"],[data-testid="stMain"] {background:#000}
header[data-testid="stHeader"] {display:none}
.block-container {max-width:1250px;padding:3.6rem 1.2rem 1rem}
</style>""", unsafe_allow_html=True)

weights = load()
studio = st.components.v2.component(
    "wave_studio", css=(root/"studio.css").read_text()+" .summary b:empty{display:none} button:disabled{opacity:.45;cursor:default}@media(max-width:650px){#clear{left:80px!important}#predict{left:184px!important}}", js=(root/"pad.js").read_text(),
    html="""
    <main>
      <div class="top"><h1>Digit Recognizer</h1></div>
      <p>Draw a digit from 0 to 9 and press Predict to light up the network.</p>
      <div class="stage">
        <canvas width="2200" height="900" aria-label="Animated neural network with ten digit scores"></canvas>
        <div id="pad" aria-label="Writing pad"></div>
        <button id="clear" style="left:10%">↺ &nbsp; Clear</button>
        <button id="predict" disabled style="position:absolute;left:23%;top:91%;transform:translate(-50%,-50%);height:8%;padding:0 12px;background:#000;color:#bafaff;border-color:#56efff;font-weight:700">✦ Predict</button>
      </div>
      <div class="summary" aria-live="polite"><b></b><span>Draw on the left to begin</span></div>
      <footer>BINISHAACHARYA &nbsp; / &nbsp; NEURAL NETWORK LAB</footer>
    </main>""")
studio(key="waves", data=[m.tolist() for m in weights])

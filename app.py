from pathlib import Path
import streamlit as st
from model import normalize, train

st.set_page_config(page_title="Digit Studio", page_icon="✍️")
st.caption("BINISHAACHARYA   /   HANDWRITING LAB")
st.title("Digit Studio")
st.write("Draw one digit from 0 to 9. Lift your finger or mouse to see the prediction.")

pad = st.components.v2.component(
    "digit_pad",
    html='<canvas width="112" height="112" aria-label="Draw a digit"></canvas><button>Clear drawing</button>',
    css="""
    canvas {display:block;width:100%;aspect-ratio:1;touch-action:none;
            background:#162640;border-radius:18px;cursor:crosshair}
    button {width:100%;margin-top:10px;border:none;padding:12px;border-radius:12px;
            font:600 15px system-ui;color:#103c38;background:#b5f2de;cursor:pointer}
    button:hover {background:#8de6ca}
    """,
    js=Path(__file__).with_name("pad.js").read_text(),
)
model, correct, total = st.cache_resource(train)()
left, right = st.columns(2, gap="large")
with left:
    result = pad(key="ink", on_pixels_change=lambda: None)
    pixels = getattr(result, "pixels", None)
    row = normalize(pixels) if pixels else None
with right:
    if row is None:
        st.subheader("Waiting for a digit")
        st.write("Try a large, upright 3. Use Clear drawing before starting another digit.")
    else:
        scores = model.predict_proba(row)[0]
        best = scores.argmax()
        st.metric("Top prediction", str(model.classes_[best]))
        for i in scores.argsort()[::-1][:3]:
            st.progress(float(scores[i]), text=f"Digit {model.classes_[i]} · {scores[i]:.1%}")
        st.caption("These are model estimates. Even a confident guess can be wrong.")
        st.image(row.reshape(8, 8)/16, width=96, caption="Model input")
st.divider()
st.caption(f"Test accuracy · {correct}/{total} ({correct/total:.2%}) on held-out dataset images. "
           "Freehand drawings may perform differently.")

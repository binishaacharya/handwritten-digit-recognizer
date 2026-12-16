# Digit Recognizer

Draw a digit on the left. Press **Predict** to update the hidden layer and all ten class probabilities. Clear resets the pad.

## Run locally

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

The 28 × 28 dotted pad is a visual guide. The browser centers and resizes ink to 16 × 16, then applies the trained network weights locally. Dot brightness reflects ReLU activations in the 128-unit layer. Cyan and white waves illustrate selected connections. Their motion and stroke origins are decorative. The output bars show softmax estimates.

The local weights in `studio-weights.npz` scored 8,167/8,400 correct (97.23%) on a stratified 20% test split with seed 42. Freehand accuracy can differ.

## Credits

Project by binishaacharya. Training uses the local 42,000-row training CSV from gravityonmars/digit-recognizer. Retraining with `python model.py` requires `../digit-recognizer/train.csv`. The CSV is not included.

Inspired by [gravityonmars/digit-recognizer](https://github.com/gravityonmars/digit-recognizer) and Muhammad Ahmad’s neural network visualizer. 

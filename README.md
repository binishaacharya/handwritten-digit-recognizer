# Digit Studio

A handwriting experiment by **binishaacharya**. Draw a digit, inspect its 8 × 8 grayscale representation, and compare the top three class probabilities.

## Run on macOS or Linux

Tested with Python 3.13. From the project directory, run

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m streamlit run app.py
```

Draw a single digit with a mouse or touchscreen. Lift between strokes and use **Clear drawing** to start again. Try drawing the same number with different slants.

## Model and evaluation

The app trains an RBF support vector classifier on startup and caches it in memory. Run `python model.py` to reproduce the evaluation. A stratified split with seed 42 reserves 360 of 1,797 images for testing. The classifier correctly labeled 358 of 360 (99.44%). This measures performance on dataset images only. Freehand strokes may differ in shape and thickness.

The canvas sends stroke opacity to the Streamlit server. Python crops, centers and downsamples the strokes to 64 intensity values. The app does not save drawings.

## Credits

Training data comes from [scikit-learn’s digits dataset](https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html), derived from the UCI Optical Recognition of Handwritten Digits dataset by E. Alpaydin and C. Kaynak.

Inspired by [gravityonmars/digit-recognizer](https://github.com/gravityonmars/digit-recognizer). This independent implementation uses its own code and training pipeline. No original repository files are redistributed.

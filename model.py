from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC
import numpy as np
from PIL import Image


def train():
    x, y = load_digits(return_X_y=True)
    a, b, c, d = train_test_split(x, y, stratify=y, random_state=42, test_size=.2)
    model = SVC(C=8, probability=True, random_state=42).fit(a, c)
    return model, int((model.predict(b) == d).sum()), len(d)


def normalize(pixels):
    ink = Image.fromarray(np.array(pixels, dtype=np.uint8).reshape(112, 112))
    if not ink.getbbox():
        return None
    ink = ink.crop(ink.getbbox())
    scale = min(44 / ink.width, 60 / ink.height)
    ink = ink.resize((max(1, round(scale * ink.width)), max(1, round(scale * ink.height))))
    frame = Image.new('L', (64, 64))
    frame.paste(ink, ((64 - ink.width)//2, (64 - ink.height)//2))
    return np.asarray(frame.resize((8, 8), Image.Resampling.BOX)).reshape(1, 64) / 255 * 16


if __name__ == '__main__':
    _, correct, total = train()
    print(f'{correct}/{total} correct ({correct/total:.2%})')

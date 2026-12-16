from pathlib import Path
import numpy as np
from PIL import Image
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from threadpoolctl import threadpool_limits

ROOT = Path(__file__).resolve().parent
WEIGHTS = ROOT / 'studio-weights.npz'


def normalize(img):
    crop = img.crop(img.getbbox())
    crop.thumbnail((14, 14), Image.Resampling.LANCZOS)
    frame = Image.new('L', (16, 16))
    frame.paste(crop, ((16-crop.width)//2, (16-crop.height)//2))
    return np.asarray(frame).flatten().astype('float32') / 255


def fit():
    source = ROOT.parent / 'digit-recognizer' / 'train.csv'
    rows = np.loadtxt(source, delimiter=',', skiprows=1, dtype=np.uint8)
    x = np.stack([normalize(Image.fromarray(row[1:].reshape(28,28))) for row in rows])
    y = rows[:,0]
    a,b,c,d = train_test_split(x,y,stratify=y,random_state=42,test_size=.2)
    with threadpool_limits(limits=2):
        net = MLPClassifier(hidden_layer_sizes=(128,), early_stopping=True,
                            n_iter_no_change=6, random_state=42).fit(a,c)
        print((net.predict(b)==d).sum(),len(d))
    np.savez_compressed(WEIGHTS,*net.coefs_,*net.intercepts_)


def load():
    with np.load(WEIGHTS, allow_pickle=False) as weights:
        return [weights[key] for key in weights.files]


if __name__ == '__main__':
    fit()

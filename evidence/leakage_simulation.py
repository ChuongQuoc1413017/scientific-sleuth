"""Evidence for the AI lesson: choosing features before the split gives high accuracy on pure noise.

400 datasets of random numbers, each with 45 qubits and 246 calibration readings and no real difference between the groups.
"Leaky":  the 14 readings with the largest group difference are chosen from all 45 qubits, then 5-fold cross-validation is run.
"Honest": the 14 readings are chosen again inside each fold, from the training qubits only.
Model: logistic regression with a small ridge penalty. Needs numpy. Run: python leakage_simulation.py
Result with these seeds (0 to 399): leaky 0.820, honest 0.483.
"""
import numpy as np
from concurrent.futures import ProcessPoolExecutor
def fit(X,y,l=1.0,it=60):  # ridge logistic, Newton
    m,s=X.mean(0),X.std(0)+1e-9; Z=np.c_[np.ones(len(X)),(X-m)/s]; w=np.zeros(Z.shape[1]); R=l*np.eye(len(w)); R[0,0]=0
    for _ in range(it):
        p=1/(1+np.exp(-np.clip(Z@w,-30,30))); g=Z.T@(p-y)+R@w; H=(Z*(p*(1-p))[:,None]).T@Z+R; d=np.linalg.solve(H,g); w-=d
        if abs(d).max()<1e-7: break
    return lambda Q:(np.c_[np.ones(len(Q)),(Q-m)/s]@w>0).astype(int)
def top(X,y,k): a,b=X[y==1],X[y==0]; return np.argsort(-abs((a.mean(0)-b.mean(0))/np.sqrt(a.var(0,ddof=1)/len(a)+b.var(0,ddof=1)/len(b))))[:k]
def one(seed):
    r=np.random.default_rng(seed); n=45; X=r.normal(size=(n,246)); y=r.permutation([1]*23+[0]*22); f=r.permutation(n)%5; A=top(X,y,14); u=v=0
    for k in range(5):
        tr,te=f!=k,f==k; u+=(fit(X[tr][:,A],y[tr])(X[te][:,A])==y[te]).sum(); B=top(X[tr],y[tr],14); v+=(fit(X[tr][:,B],y[tr])(X[te][:,B])==y[te]).sum()
    return u/n,v/n
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as pool:
        R = np.array(list(pool.map(one, range(400), chunksize=20)))
    print(f'leaky  {R[:, 0].mean():.3f} (spread between datasets {R[:, 0].std():.3f})')
    print(f'honest {R[:, 1].mean():.3f} (spread between datasets {R[:, 1].std():.3f})')

"""Final network on everything, exported for src/server/essay-ai/model.onnx."""
import numpy as np,pandas as pd,torch,onnx,os
from nn import *
import cv_net as nnf,cv_words as V
torch.set_num_threads(4);E=V.E
m,k=load('base');X=nnf.dom(-9);print(len(X),flush=True)
train(m,k,[x[0] for x in X],[x[1] for x in X],[x[2] for x in X],ep=1,lr=4e-5,seed=9);m.save_pretrained('final');k.save_pretrained('final')
m.eval();m.config.return_dict=False
class W(torch.nn.Module):
    def __init__(s,m): super().__init__();s.m=m
    def forward(s,i,a): return s.m(input_ids=i,attention_mask=a)[0]
i=torch.randint(5,900,(2,32));torch.onnx.export(W(m),(i,torch.ones_like(i)),'f.onnx',input_names=['ids','mask'],output_names=['z'],dynamic_axes={'ids':{0:'b',1:'n'},'mask':{0:'b',1:'n'},'z':{0:'b'}},opset_version=17,dynamo=False)
from onnxruntime.quantization import quantize_dynamic,QuantType
quantize_dynamic('f.onnx','../../src/server/essay-ai/model.onnx',weight_type=QuantType.QInt8,per_channel=True)
print(os.path.getsize('f.onnx'),os.path.getsize('../../src/server/essay-ai/model.onnx'),'DONE')

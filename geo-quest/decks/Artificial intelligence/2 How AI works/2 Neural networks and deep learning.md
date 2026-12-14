---
title: Neural networks and deep learning
---
Step 2 of 8. Machine learning needs something that can *learn*. The most successful learner is the neural network: layers of simple units whose connection strengths are adjusted until the answers come out right. Written from Wikipedia's *Neural network (machine learning)* and *Deep learning* articles, December 2026.

:::lesson
## Layers of simple units

An **artificial neural network** is made of **neurons** (nodes) joined by connections, loosely inspired by the brain. Each neuron takes numbers in, multiplies each by a **weight**, adds them up with a **bias**, and passes the sum through a nonlinear **activation function** to produce one number out.

### Layers
Neurons are arranged in **layers**: an **input layer** that takes the raw data (the pixels of an image), **hidden layers** in the middle, and an **output layer** that gives the answer. A network with at least two hidden layers is called **deep**, and **deep learning** is machine learning with such networks. Each layer builds on the last: pixels become edges, edges become eyes and noses, those become a face. The network finds which features matter **by itself**; before deep learning, engineers hand-crafted them.

### Training
Training means adjusting the weights. A **loss function** measures how wrong the network's output is; **backpropagation** works out how much each weight contributed to the error by passing the error backward through the layers; and a method such as **gradient descent** nudges the weights to reduce it, by an amount set by the **learning rate**. Repeat over millions of examples.

### Why now?
The ideas are old: perceptrons (1958), backpropagation (popularized 1986), convolutional networks for digits (LeCun, 1989). They took off around 2012 when **GPUs** and huge datasets arrived: **AlexNet** won ImageNet, and deep learning swept through vision, speech and translation.
:::

## The artificial neuron
related: artificial neuron, activation function
- An artificial neural network is built from connected units called {{artificial neurons|what?}}, which loosely model the neurons in the brain.
- The strength of each connection between two neurons is set by a {{weight|what?}}, which is adjusted as the network learns.
- A neuron adds up its weighted inputs plus a bias, then passes the result through a nonlinear {{activation function|what?}} to produce its output.
- The connections between neurons loosely model the brain's {{synapses|what?}}.

## Layers
related: deep learning, convolutional neural network, recurrent neural network
- The first layer of a neural network, which takes in the raw data, is the {{input|which?}} layer.
- The layers between input and output are the {{hidden|which?}} layers.
- A neural network is typically called a {{deep|how?}} neural network if it has at least two hidden layers.
- In a network that recognizes faces, the first layer may find basic shapes like lines and circles, the next arrangements of edges, then noses and eyes, and a later layer the {{face|what?}} itself.
- Before deep learning, engineers had to {{hand-craft|how?}} the features a classifier used; deep learning discovers useful features from the data automatically.
- Networks in which signals only flow forward, layer to layer, are called {{feedforward|which?}} networks, while those with connections back to earlier layers are recurrent.
- Convolutional neural networks, used for images, connect each neuron to only {{a small section|how much?}} of the previous layer, such as one patch of an image.

## Training
related: backpropagation, gradient descent
- Training a neural network means adjusting its {{weights|what?}} so that its answers become more accurate.
- A {{loss function|what?}} measures how far a network's predictions are from the desired values; a perfect prediction has a loss of 0.
- {{Backpropagation|which method?}} adjusts a network's weights by passing the error from the output layer backward toward the input layer.
- Backpropagation calculates the {{gradient|what?}} of the loss function with respect to each weight, meaning the slope that shows which way to nudge it, and the weights are then updated accordingly.
- The learning rate sets the size of each corrective step: a high one trains faster but with lower final accuracy, while a low one is {{slower but more accurate|what trade-off?}}.
- Unlike a brain, a neural network's training takes place {{before|when?}} it is deployed, and does not continue afterward.
- Settings chosen before training, such as the learning rate, batch size and the number of layers, are called {{hyperparameters|what?}}.

## How deep learning took off
related: Frank Rosenblatt, Yann LeCun, AlexNet, ImageNet
- Interest in neural networks revived in the 1980s because of the {{backpropagation|which algorithm?}} algorithm, which allowed multi-layer networks to be trained efficiently.
- In 1989 Yann LeCun's convolutional network {{LeNet|which network?}} learned to read handwritten ZIP codes on mail, with training taking three days.
- In October 2012 {{AlexNet|which network?}}, by Krizhevsky, Sutskever and Hinton, won the ImageNet competition by a significant margin over shallow methods.
also in: Geoffrey Hinton, History of AI
- Training deep networks was sped up by {{GPUs|which hardware?}}, graphics chips, and by very large datasets.
- Generative adversarial networks, introduced by Ian Goodfellow's team in 2014, train two networks in a contest, a generator and a {{discriminator|what?}}, in a game where one's gain is the other's loss.
- In 2015 the residual network, or {{ResNet|which network?}}, made it possible to train much deeper networks, after stacking too many layers had caused training accuracy to fall.
- Despite their inspiration from the brain, today's neural networks are generally seen as {{low-quality|what kind of?}} models of how brains actually work.

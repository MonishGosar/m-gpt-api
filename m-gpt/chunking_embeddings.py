# embedding_generator.py
import os
import pickle
import numpy as np
from sentence_transformers import SentenceTransformer
from langchain.text_splitter import RecursiveCharacterTextSplitter
import faiss

def load_and_split_documents():
    file_path = "C:/Users/monis/Desktop/Misc Projetcs/Portfolio_2/m-gpt/About-Me-2.txt"
    with open(file_path, "r", encoding="utf-8") as f:
        text = f.read()
    splitter = RecursiveCharacterTextSplitter(chunk_size=200, chunk_overlap=50)
    return splitter.split_text(text)

def generate_embeddings(chunks, model):
    return model.encode(chunks)

def main():
    chunks = load_and_split_documents()
    with open("chunks.pkl", "wb") as f:
        pickle.dump(chunks, f)

    model = SentenceTransformer('all-MiniLM-L6-v2')
    embeddings = generate_embeddings(chunks, model)
    np.save("embeddings.npy", embeddings)

    index = faiss.IndexFlatL2(embeddings.shape[1])
    index.add(embeddings)
    faiss.write_index(index, "faiss_index.bin")

    print("✅ Chunks, embeddings, and FAISS index saved successfully!")

if __name__ == "__main__":
    main()

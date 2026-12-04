USE ong_projeto_unimar;

INSERT IGNORE INTO categories (name, description) VALUES
  ('Alimentos', 'Alimentos não perecíveis e cestas básicas'),
  ('Higiene', 'Produtos de higiene pessoal e limpeza'),
  ('Roupas', 'Roupas, calçados e acessórios'),
  ('Outros', 'Demais itens recebidos para doação');

INSERT IGNORE INTO items (category_id, name, unit)
SELECT c.id, v.name, v.unit
FROM categories c
JOIN (
  SELECT 'Alimentos' category_name, 'Arroz 5 kg' name, 'pacote' unit
  UNION ALL SELECT 'Alimentos', 'Feijão 1 kg', 'pacote'
  UNION ALL SELECT 'Alimentos', 'Leite', 'litro'
  UNION ALL SELECT 'Higiene', 'Sabonete', 'unidade'
  UNION ALL SELECT 'Higiene', 'Creme dental', 'unidade'
  UNION ALL SELECT 'Roupas', 'Camiseta', 'peça'
  UNION ALL SELECT 'Outros', 'Cobertor', 'unidade'
) v ON v.category_name = c.name;

INSERT IGNORE INTO donors (name, cpf, email, phone, is_active) VALUES
  ('Maria Oliveira', '52998224725', 'maria@example.com', '(14) 99999-1111', 1),
  ('João Santos', '11144477735', 'joao@example.com', '(14) 98888-2222', 1),
  ('Ana Souza', '93541134780', 'ana@example.com', '(14) 97777-3333', 1);


-- Cria usuario administrador

USE ong_projeto_unimar;

INSERT IGNORE INTO users (name, email, password_hash, role, is_active)
VALUES (
    'Administrador',
    'admin@ong.com',
    '$2b$10$44tQ.Eh6GWICV3LonscDJuHg3.h6x152ibzECsfewVca8PDtrvbSK',
    'admin',
    1
);
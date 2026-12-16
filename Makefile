.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara845 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara845 demo

grafico:
	./bin/ara845 grafico assets/grafico.svg

serve:
	./bin/ara845 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara845 grafico /tmp/ara845-grafico-check.svg
	diff assets/grafico.svg /tmp/ara845-grafico-check.svg
	./bin/ara845 demo > /dev/null
	./bin/ara845 letreiro exemplo/letreiros-demo.json > /dev/null

clean:
	rm -rf node_modules dist letreiros

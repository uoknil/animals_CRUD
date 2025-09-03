const model = require("../models/model");

class Controller {

    getAll(req, res) {
    res.status(200).json(model.getAll());
}


    get(req, res) {
        const resource = model.get(+req.params.id);
        if (resource) {
            res.send(resource);
        } else {
            res.status(404).send(`Resource with id ${req.params.id} not found.`);
        }
    }

   create = (req, res) => {
  try {
    const created = model.create(req.body);
    res.status(201).json(created);   // wichtig: JSON zurück
  } catch (e) {
    res.status(400).json({ error: String(e) });
  }
};


    update = (req, res) => {
  // id in eine Zahl umwandeln (dein +… ist ok; hier der klare Stil)
  const id = Number(req.params.id);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: 'id must be a number' });
  }

  try {
    // aktualisieren (wirft ggf. Fehler, wenn es die id nicht gibt)
    const updated = model.update(id, req.body);

    // wichtig: aktualisiertes Objekt zurückgeben (Client erwartet JSON)
    return res.status(200).json(updated);
  } catch (e) {
    // z. B. "Resource with <id> does not exist..."
    return res.status(404).json({ error: e.message });
  }
};

    delete(req, res) {
        /* Deletes the given resource from the model.Checks the incoming id first
         * After deleting the resource, sends back status 204. */
        const id = +req.params.id;

        if (!model.get(id)) {
            res.status(404).send(`No resource with id ${id} exists. Delete not possible.`);
        } else {
            model.delete(id);
            res.sendStatus(204);
        }
    }
}

module.exports = new Controller();
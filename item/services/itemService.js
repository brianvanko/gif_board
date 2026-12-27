var Item = require('../models/item.js');

function notFound(res) {
	return res.status(404).json({error: 'item not found'});
}

// The details are logged on the server and never sent to the client.
function internalError(res, err) {
	console.error(err);
	return res.status(500).json({error: 'internal error'});
}

// An id that cannot be cast to an ObjectId cannot belong to any item.
function lookupError(res, err) {
	if (err.name === 'CastError') return notFound(res);
	return internalError(res, err);
}

exports.createItem = function(req, res){
	var item = new Item();

	item.name = req.body.name;
	item.description = req.body.description;
	item.thumb = req.body.thumb;
	item.category = req.body.category;

	item.save(function (err) {
		if (err) return internalError(res, err);

		res.json({msg: 'item created'});
	});
};

exports.getAll = function(req, res){
	console.log('get all items');
	Item.find(function (err, items) {
		if (err) return internalError(res, err);

		res.json(items);
	});
};

exports.deleteItem = function(req, res){
    Item.remove({
        _id: req.params.item_id
	}, function(err, info) {
		if (err) return lookupError(res, err);
		if (info && info.result && info.result.n === 0) return notFound(res);
        res.json({ msg: 'Successfully deleted' });
	}); 
};

exports.editItem = function(req, res){
	Item.findById(req.params.item_id, function (err, item) {
		if (err) return lookupError(res, err);
		if (!item) return notFound(res);

		if (req.body.name) item.name = req.body.name;
		if (req.body.description) item.description = req.body.description;
		if (req.body.thumb) item.thumb = req.body.thumb;
		if (req.body.category) item.category = req.body.category;

		item.save(function (err) {
			if (err) return internalError(res, err);

			res.json({msg: 'Item updated'});
		});
	});	
};

exports.findItem = function(req, res){
	Item.findById(req.params.item_id, function (err, item) {
		if (err) return lookupError(res, err);
		if (!item) return notFound(res);

		res.json(item);
	});
};

exports.getItemsByCategory = function(req, res){
	console.log('name', req.params.name)
	var cat = String(req.params.name).toUpperCase();
	Item.find({category: cat}, function (err, items) {
		if (err) return internalError(res, err);
		console.log('items', items)
	 	res.json(items);
	});	
};

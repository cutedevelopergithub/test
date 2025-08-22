import express from 'express';
import App from '../../models/applinks.models.mjs';
import User from '../../models/user.models.mjs'

const router = express.Router();
router.use(express.json());


router.get('/', (req, res) => {
    const user = req.session.user;
    res.render('universal-change', { user });
});



router.post("/", async (req, res) => {
  try {
    const { name, link } = req.body;
    console.log(req.body);

    if (!name || !link) {
      return res.status(400).json({ message: "Name and link are required." });
    }

    const result = await User.updateMany(
      {}, // Update all users
      {
        $set: {
          offer: name,
          assignedLink: link,
        },
      }
    );

    console.log("Update Result:", result);

    res.status(201).json({ message: "Assigned link updated successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update assigned link." });
  }
});




router.post('/prioritylink', async (req, res) => {
    try {
        const { name, link, priority } = req.body;
        if (!name || !link || !priority) {
            return res.status(400).json({ message: 'Name, link, and priority are required.' });
        }
        const newPriorityLink = new App({ appname: name, applink: link, priority: priority });
        await newPriorityLink.save();
        res.status(201).json({ message: 'Priority link saved successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to save priority link.' });
    }
});

router.get('/totalpriority', async (req, res) => {
    try {
        const priorityLinks = await App.find();
        res.status(200).json(priorityLinks);
    } catch (error) {
        console.error('Error in GET /totalpriority:', error.message);
        res.status(500).json({ message: 'Failed to fetch priority links.' });
    }
});


router.delete('/deletelink/:_id', async (req, res) => {
    try {
        const { _id } = req.params;
        const deletedLink = await App.findByIdAndDelete(_id);

        if (!deletedLink) {
            return res.status(404).json({ message: 'Link not found.' });
        }

        res.status(200).json({ message: 'Link deleted successfully!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Failed to delete link.' });
    }
});

export default router;
